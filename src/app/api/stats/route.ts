import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError } from "@/lib/api";
import { parseBusinessTypes } from "@/lib/slug";

export async function GET() {
  try {
    const [
      businessesCount,
      verifiedBusinessesCount,
      productsForSaleCount,
      rawMaterialsCount,
      buyRequirementsCount,
      categoriesCount,
      currenciesCount,
      businessLocations,
    ] = await Promise.all([
      prisma.business.count({ where: { status: "ACTIVE" } }),
      prisma.business.count({ where: { status: "ACTIVE", isVerified: true } }),
      prisma.listing.count({
        where: {
          status: "ACTIVE",
          type: "PRODUCT_FOR_SALE",
          business: { status: "ACTIVE" },
        },
      }),
      prisma.listing.count({
        where: {
          status: "ACTIVE",
          type: "RAW_MATERIAL_SUPPLY",
          business: { status: "ACTIVE" },
        },
      }),
      prisma.listing.count({
        where: {
          status: "ACTIVE",
          type: "BUY_REQUIREMENT",
          business: { status: "ACTIVE" },
        },
      }),
      prisma.category.count(),
      prisma.currency.count({ where: { isActive: true } }),
      prisma.business.findMany({
        where: { status: "ACTIVE" },
        select: { country: true, city: true, businessTypes: true },
      }),
    ]);

    const countries = Array.from(
      new Set(businessLocations.map((b) => b.country.trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));

    const cities = Array.from(
      new Set(businessLocations.map((b) => b.city.trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));

    const businessTypes = Array.from(
      new Set(
        businessLocations.flatMap((b) => parseBusinessTypes(b.businessTypes))
      )
    ).sort((a, b) => a.localeCompare(b));

    return NextResponse.json({
      stats: {
        businesses: businessesCount,
        verifiedBusinesses: verifiedBusinessesCount,
        productsForSale: productsForSaleCount,
        rawMaterials: rawMaterialsCount,
        buyRequirements: buyRequirementsCount,
        countries: countries.length,
        categories: categoriesCount,
        currencies: currenciesCount,
      },
      filters: {
        countries,
        cities,
        businessTypes,
      },
    });
  } catch (err) {
    console.error("GET /api/stats error:", err);
    return jsonError("Failed to load stats", 500);
  }
}

