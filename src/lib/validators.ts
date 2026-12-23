import { z } from "zod";

const optionalTrimmed = (max = 500) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null));

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .optional()
  .nullable()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine(
    (v) =>
      v === null ||
      v.startsWith("http://") ||
      v.startsWith("https://") ||
      v.startsWith("/"),
    "URL must start with http://, https://, or /"
  );

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  email: z.string().trim().toLowerCase().email("Valid email is required").max(180),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: optionalTrimmed(400),
  parentId: optionalTrimmed(64),
});

export const currencySchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(2)
    .max(10)
    .regex(/^[A-Z0-9]+$/, "Currency code must be alphanumeric (e.g. USD, INR)"),
  name: z.string().trim().min(2).max(80),
  symbol: z.string().trim().min(1).max(10),
  isActive: z.boolean().optional(),
});

export const businessSchema = z.object({
  name: z.string().trim().min(2, "Business name is required").max(160),
  tagline: optionalTrimmed(200),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(5000),
  logoUrl: optionalUrl,
  coverUrl: optionalUrl,
  businessTypes: z.array(z.string().trim().min(1).max(60)).max(15).default([]),
  yearEstablished: z
    .number()
    .int()
    .min(1800)
    .max(new Date().getFullYear())
    .optional()
    .nullable(),
  companySize: optionalTrimmed(80),
  contactPerson: optionalTrimmed(120),
  contactRole: optionalTrimmed(120),
  phone: z.string().trim().min(5, "Phone number is required").max(40),
  email: z.string().trim().toLowerCase().email("Valid business email is required").max(180),
  website: optionalUrl,
  whatsapp: optionalTrimmed(80),
  addressLine: optionalTrimmed(240),
  city: z.string().trim().min(1, "City is required").max(120),
  stateRegion: optionalTrimmed(120),
  postalCode: optionalTrimmed(30),
  country: z.string().trim().min(2, "Country is required").max(120),
  timezone: optionalTrimmed(80),
  businessHours: optionalTrimmed(200),
  taxId: optionalTrimmed(120),
  certifications: optionalTrimmed(400),
  paymentTerms: optionalTrimmed(300),
  shippingTerms: optionalTrimmed(300),
});

export const businessUpdateSchema = businessSchema.partial().extend({
  status: z.enum(["ACTIVE", "PENDING", "SUSPENDED"]).optional(),
  isVerified: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
});

export const listingSchema = z
  .object({
    businessId: z.string().trim().min(1, "Business is required"),
    categoryId: z.string().trim().min(1, "Category is required"),
    currencyId: z.string().trim().min(1, "Currency is required"),
    type: z.enum(["PRODUCT_FOR_SALE", "RAW_MATERIAL_SUPPLY", "BUY_REQUIREMENT"]),
    title: z.string().trim().min(3, "Title must be at least 3 characters").max(180),
    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters")
      .max(5000),
    specifications: optionalTrimmed(3000),
    tags: optionalTrimmed(500),
    imageUrl: optionalUrl,
    unit: z.string().trim().min(1, "Unit is required").max(40),
    minPrice: z.number().nonnegative().optional().nullable(),
    maxPrice: z.number().nonnegative().optional().nullable(),
    moq: z.number().int().positive().optional().nullable(),
    leadTime: optionalTrimmed(120),
    shippingScope: optionalTrimmed(200),
    status: z.enum(["ACTIVE", "PAUSED", "CLOSED"]).optional(),
  })
  .refine(
    (data) =>
      data.minPrice == null ||
      data.maxPrice == null ||
      data.maxPrice >= data.minPrice,
    {
      message: "Max price must be greater than or equal to min price",
      path: ["maxPrice"],
    }
  );

export const listingUpdateSchema = z
  .object({
    categoryId: z.string().trim().min(1).optional(),
    currencyId: z.string().trim().min(1).optional(),
    type: z
      .enum(["PRODUCT_FOR_SALE", "RAW_MATERIAL_SUPPLY", "BUY_REQUIREMENT"])
      .optional(),
    title: z.string().trim().min(3).max(180).optional(),
    description: z.string().trim().min(10).max(5000).optional(),
    specifications: optionalTrimmed(3000),
    tags: optionalTrimmed(500),
    imageUrl: optionalUrl,
    unit: z.string().trim().min(1).max(40).optional(),
    minPrice: z.number().nonnegative().optional().nullable(),
    maxPrice: z.number().nonnegative().optional().nullable(),
    moq: z.number().int().positive().optional().nullable(),
    leadTime: optionalTrimmed(120),
    shippingScope: optionalTrimmed(200),
    status: z.enum(["ACTIVE", "PAUSED", "CLOSED"]).optional(),
  })
  .refine(
    (data) =>
      data.minPrice == null ||
      data.maxPrice == null ||
      data.maxPrice >= data.minPrice,
    {
      message: "Max price must be greater than or equal to min price",
      path: ["maxPrice"],
    }
  );

export const inquiryCreateSchema = z.object({
  recipientBusinessId: z.string().trim().min(1, "Recipient business is required"),
  listingId: optionalTrimmed(64),
  subject: z.string().trim().min(3, "Subject is required").max(180),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(4000),
  quantity: z.number().int().positive().optional().nullable(),
  targetUnit: optionalTrimmed(40),
  contactEmail: z.string().trim().toLowerCase().email("Valid email is required").max(180),
  contactPhone: optionalTrimmed(40),
});

export const inquiryUpdateSchema = z.object({
  status: z.enum(["NEW", "READ", "REPLIED", "CLOSED"]).optional(),
  replyMessage: optionalTrimmed(4000),
});

export const reviewCreateSchema = z.object({
  businessId: z.string().trim().min(1, "Business ID is required"),
  rating: z.number().int().min(1).max(5),
  title: optionalTrimmed(160),
  comment: z.string().trim().min(5, "Review comment is required").max(2000),
});

export const bookmarkCreateSchema = z
  .object({
    businessId: optionalTrimmed(64),
    listingId: optionalTrimmed(64),
  })
  .refine((data) => Boolean(data.businessId) !== Boolean(data.listingId), {
    message: "Provide exactly one of businessId or listingId",
  });

