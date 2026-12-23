import type { ListingType } from "@/types";
import type { BadgeVariant } from "@/components/ui/badge";

export function formatPriceRange(
  minPrice: number | null | undefined,
  maxPrice: number | null | undefined,
  symbol: string,
  code: string,
  unit: string
): string {
  const fmt = (n: number) =>
    Number.isInteger(n) ? n.toLocaleString("en-US") : n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  if (minPrice == null && maxPrice == null) {
    return `Price on request / ${unit}`;
  }
  if (minPrice != null && maxPrice != null) {
    if (minPrice === maxPrice) {
      return `${symbol}${fmt(minPrice)} ${code} / ${unit}`;
    }
    return `${symbol}${fmt(minPrice)} – ${symbol}${fmt(maxPrice)} ${code} / ${unit}`;
  }
  if (minPrice != null) {
    return `From ${symbol}${fmt(minPrice)} ${code} / ${unit}`;
  }
  return `Up to ${symbol}${fmt(maxPrice as number)} ${code} / ${unit}`;
}

export function getListingTypeMeta(type: ListingType): {
  label: string;
  shortLabel: string;
  variant: BadgeVariant;
} {
  switch (type) {
    case "RAW_MATERIAL_SUPPLY":
      return {
        label: "Raw Material Supply",
        shortLabel: "Raw Material",
        variant: "buy",
      };
    case "BUY_REQUIREMENT":
      return {
        label: "Buy Requirement (Market)",
        shortLabel: "Buyer Demand",
        variant: "sell",
      };
    case "PRODUCT_FOR_SALE":
    default:
      return {
        label: "Product for Sale",
        shortLabel: "Product",
        variant: "brand",
      };
  }
}

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "BZ";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

