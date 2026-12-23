import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  getPrismaErrorCode,
  jsonError,
  parseJsonBody,
  requireAdmin,
  safeUrl,
  validationErrorResponse,
} from "@/lib/api";
import { parseCsv } from "@/lib/csv";
import {
  buildUniqueSlug,
  normalizeTags,
  serializeBusinessTypes,
  slugify,
} from "@/lib/slug";
import {
  businessSchema,
  categorySchema,
  currencySchema,
  listingSchema,
} from "@/lib/validators";

const importRequestSchema = z.object({
  entity: z.enum(["businesses", "categories", "currencies", "listings"]),
  format: z.enum(["csv", "json"]),
  content: z.string().min(1, "Import content cannot be empty").max(2_000_000),
});

function toBool(val: unknown): boolean {
  if (typeof val === "boolean") return val;
  const s = String(val ?? "").trim().toLowerCase();
  return s === "true" || s === "1" || s === "yes";
}

function toOptNumber(val: unknown): number | null {
  if (val === undefined || val === null || String(val).trim() === "") {
    return null;
  }
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
}

function toList(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val.map((v) => String(v).trim()).filter(Boolean);
  }
  const s = String(val ?? "").trim();
  if (!s) return [];
  const sep = s.includes(";") ? ";" : s.includes("|") ? "|" : ",";
  return s
    .split(sep)
    .map((v) => v.trim())
    .filter(Boolean);
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const body = await parseJsonBody(request);
  if (!body) return jsonError("Invalid JSON body", 400);

  const parsed = importRequestSchema.safeParse(body);
  if (!parsed.success) return validationErrorResponse(parsed.error);

  const { entity, format, content } = parsed.data;

  let records: Array<Record<string, unknown>> = [];
  if (format === "csv") {
    records = parseCsv(content);
  } else {
    try {
      const json = JSON.parse(content);
      if (!Array.isArray(json)) {
        return jsonError("JSON import must be an array of objects", 400);
      }
      records = json.filter(
        (item): item is Record<string, unknown> =>
          typeof item === "object" && item !== null && !Array.isArray(item)
      );
    } catch {
      return jsonError("Invalid JSON syntax", 400);
    }
  }

  if (records.length === 0) {
    return jsonError(
      "No data rows found. Make sure your CSV has a header row and at least one data row.",
      400
    );
  }

  if (records.length > 500) {
    return jsonError("Please import up to 500 rows per batch", 400);
  }

  let imported = 0;
  let skipped = 0;
  const errors: Array<{ row: number; message: string }> = [];

  if (entity === "categories") {
    for (let i = 0; i < records.length; i++) {
      const raw = records[i];
      const check = categorySchema.safeParse({
        name: raw.name,
        description: raw.description ?? null,
      });
      if (!check.success) {
        skipped++;
        errors.push({
          row: i + 1,
          message: check.error.issues.map((x) => x.message).join("; "),
        });
        continue;
      }
      try {
        await prisma.category.create({
          data: {
            name: check.data.name,
            slug: slugify(check.data.name),
            description: check.data.description,
          },
        });
        imported++;
      } catch (err) {
        skipped++;
        errors.push({
          row: i + 1,
          message:
            getPrismaErrorCode(err) === "P2002"
              ? `Category "${check.data.name}" already exists`
              : "Database insert failed",
        });
      }
    }
  } else if (entity === "currencies") {
    for (let i = 0; i < records.length; i++) {
      const raw = records[i];
      const check = currencySchema.safeParse({
        code: raw.code,
        name: raw.name,
        symbol: raw.symbol,
        isActive: raw.isActive !== undefined ? toBool(raw.isActive) : true,
      });
      if (!check.success) {
        skipped++;
        errors.push({
          row: i + 1,
          message: check.error.issues.map((x) => x.message).join("; "),
        });
        continue;
      }
      try {
        await prisma.currency.create({
          data: {
            code: check.data.code,
            name: check.data.name,
            symbol: check.data.symbol,
            isActive: check.data.isActive ?? true,
          },
        });
        imported++;
      } catch (err) {
        skipped++;
        errors.push({
          row: i + 1,
          message:
            getPrismaErrorCode(err) === "P2002"
              ? `Currency "${check.data.code}" already exists`
              : "Database insert failed",
        });
      }
    }
  } else if (entity === "businesses") {
    for (let i = 0; i < records.length; i++) {
      const raw = records[i];
      const check = businessSchema.safeParse({
        name: raw.name,
        tagline: raw.tagline ?? null,
        description: raw.description,
        logoUrl: raw.logoUrl ?? null,
        coverUrl: raw.coverUrl ?? null,
        businessTypes: toList(raw.businessTypes),
        yearEstablished: toOptNumber(raw.yearEstablished),
        companySize: raw.companySize ?? null,
        contactPerson: raw.contactPerson ?? null,
        contactRole: raw.contactRole ?? null,
        phone: raw.phone,
        email: raw.email,
        website: raw.website ?? null,
        whatsapp: raw.whatsapp ?? null,
        addressLine: raw.addressLine ?? null,
        city: raw.city,
        stateRegion: raw.stateRegion ?? null,
        postalCode: raw.postalCode ?? null,
        country: raw.country,
        timezone: raw.timezone ?? null,
        businessHours: raw.businessHours ?? null,
        taxId: raw.taxId ?? null,
        certifications: raw.certifications ?? null,
        paymentTerms: raw.paymentTerms ?? null,
        shippingTerms: raw.shippingTerms ?? null,
      });

      if (!check.success) {
        skipped++;
        errors.push({
          row: i + 1,
          message: check.error.issues
            .map((x) => `${x.path.join(".")}: ${x.message}`)
            .join("; "),
        });
        continue;
      }

      const d = check.data;
      try {
        await prisma.business.create({
          data: {
            ownerId: auth.user.id,
            name: d.name,
            slug: buildUniqueSlug(d.name, randomBytes(3).toString("hex")),
            tagline: d.tagline,
            description: d.description,
            logoUrl: safeUrl(d.logoUrl),
            coverUrl: safeUrl(d.coverUrl),
            businessTypes: serializeBusinessTypes(d.businessTypes),
            yearEstablished: d.yearEstablished ?? null,
            companySize: d.companySize,
            contactPerson: d.contactPerson,
            contactRole: d.contactRole,
            phone: d.phone,
            email: d.email,
            website: safeUrl(d.website),
            whatsapp: d.whatsapp,
            addressLine: d.addressLine,
            city: d.city,
            stateRegion: d.stateRegion,
            postalCode: d.postalCode,
            country: d.country,
            timezone: d.timezone,
            businessHours: d.businessHours,
            taxId: d.taxId,
            certifications: d.certifications,
            paymentTerms: d.paymentTerms,
            shippingTerms: d.shippingTerms,
            isVerified: toBool(raw.isVerified),
            isFeatured: toBool(raw.isFeatured),
            status: "ACTIVE",
          },
        });
        imported++;
      } catch (err) {
        skipped++;
        errors.push({
          row: i + 1,
          message:
            getPrismaErrorCode(err) === "P2002"
              ? "Duplicate business slug"
              : "Database insert failed",
        });
      }
    }
  } else {
    // Listings import: resolve business, category, and currency dynamically from DB
    const [allBusinesses, allCategories, allCurrencies] = await Promise.all([
      prisma.business.findMany({ select: { id: true, name: true, slug: true } }),
      prisma.category.findMany({ select: { id: true, name: true, slug: true } }),
      prisma.currency.findMany({ select: { id: true, code: true } }),
    ]);

    for (let i = 0; i < records.length; i++) {
      const raw = records[i];
      const bizKey = String(raw.businessSlug || raw.businessName || "").trim().toLowerCase();
      const catKey = String(raw.categorySlug || raw.categoryName || "").trim().toLowerCase();
      const curKey = String(raw.currencyCode || "").trim().toUpperCase();

      const biz = allBusinesses.find(
        (b) => b.slug.toLowerCase() === bizKey || b.name.toLowerCase() === bizKey
      );
      const cat = allCategories.find(
        (c) => c.slug.toLowerCase() === catKey || c.name.toLowerCase() === catKey
      );
      const cur = allCurrencies.find((c) => c.code.toUpperCase() === curKey);

      if (!biz) {
        skipped++;
        errors.push({ row: i + 1, message: `Business not found: "${bizKey}"` });
        continue;
      }
      if (!cat) {
        skipped++;
        errors.push({ row: i + 1, message: `Category not found: "${catKey}"` });
        continue;
      }
      if (!cur) {
        skipped++;
        errors.push({ row: i + 1, message: `Currency code not found: "${curKey}"` });
        continue;
      }

      const check = listingSchema.safeParse({
        businessId: biz.id,
        categoryId: cat.id,
        currencyId: cur.id,
        type: String(raw.type || "").trim().toUpperCase(),
        title: raw.title,
        description: raw.description,
        specifications: raw.specifications ?? null,
        tags: raw.tags ?? null,
        imageUrl: raw.imageUrl ?? null,
        unit: raw.unit,
        minPrice: toOptNumber(raw.minPrice),
        maxPrice: toOptNumber(raw.maxPrice),
        moq: toOptNumber(raw.moq),
        leadTime: raw.leadTime ?? null,
        shippingScope: raw.shippingScope ?? null,
      });

      if (!check.success) {
        skipped++;
        errors.push({
          row: i + 1,
          message: check.error.issues
            .map((x) => `${x.path.join(".")}: ${x.message}`)
            .join("; "),
        });
        continue;
      }

      const d = check.data;
      try {
        await prisma.listing.create({
          data: {
            businessId: d.businessId,
            categoryId: d.categoryId,
            currencyId: d.currencyId,
            type: d.type,
            title: d.title,
            slug: buildUniqueSlug(d.title, randomBytes(3).toString("hex")),
            description: d.description,
            specifications: d.specifications,
            tags: normalizeTags(d.tags),
            imageUrl: safeUrl(d.imageUrl),
            unit: d.unit,
            minPrice: d.minPrice ?? null,
            maxPrice: d.maxPrice ?? null,
            moq: d.moq ?? null,
            leadTime: d.leadTime,
            shippingScope: d.shippingScope,
            status: "ACTIVE",
          },
        });
        imported++;
      } catch {
        skipped++;
        errors.push({ row: i + 1, message: "Database insert failed" });
      }
    }
  }

  return NextResponse.json({
    entity,
    totalRows: records.length,
    imported,
    skipped,
    errors: errors.slice(0, 50),
  });
}

