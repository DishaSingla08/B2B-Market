export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
  return base || "item";
}

export function buildUniqueSlug(
  baseInput: string,
  suffix: string
): string {
  const base = slugify(baseInput);
  return `${base}-${suffix}`;
}

export function parseBusinessTypes(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .map((item) => String(item).trim())
        .filter(Boolean);
    }
    return [];
  } catch {
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
}

export function serializeBusinessTypes(types: string[]): string {
  const unique = Array.from(
    new Set(types.map((t) => t.trim()).filter(Boolean))
  );
  return JSON.stringify(unique);
}

export function normalizeTags(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = Array.from(
    new Set(
      raw
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean)
    )
  );
  return cleaned.length > 0 ? cleaned.join(", ") : null;
}

