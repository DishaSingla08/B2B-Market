"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Info, PackagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { ListingStatus, ListingType } from "@/types";

export interface SimpleBusiness {
  id: string;
  name: string;
}

export interface SimpleCategory {
  id: string;
  name: string;
}

export interface SimpleCurrency {
  id: string;
  code: string;
  symbol: string;
  name: string;
}

export interface EditableListing {
  id: string;
  businessId: string;
  categoryId: string;
  currencyId: string;
  type: ListingType;
  title: string;
  description: string;
  specifications: string | null;
  tags: string | null;
  imageUrl: string | null;
  unit: string;
  minPrice: number | null;
  maxPrice: number | null;
  moq: number | null;
  leadTime: string | null;
  shippingScope: string | null;
  status: ListingStatus;
}

interface ListingFormProps {
  businesses: SimpleBusiness[];
  categories: SimpleCategory[];
  currencies: SimpleCurrency[];
  defaultType?: ListingType;
  initial?: EditableListing;
  isAdmin?: boolean;
  onSuccess?: (listingId: string) => void;
  onCancel?: () => void;
}

export function ListingForm({
  businesses,
  categories,
  currencies,
  defaultType = "PRODUCT_FOR_SALE",
  initial,
  isAdmin = false,
  onSuccess,
  onCancel,
}: ListingFormProps) {
  const isEdit = Boolean(initial);

  const [businessId, setBusinessId] = useState(
    initial?.businessId ?? businesses[0]?.id ?? ""
  );
  const [categoryId, setCategoryId] = useState(
    initial?.categoryId ?? categories[0]?.id ?? ""
  );
  const [currencyId, setCurrencyId] = useState(
    initial?.currencyId ?? currencies[0]?.id ?? ""
  );
  const [type, setType] = useState<ListingType>(initial?.type ?? defaultType);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [specifications, setSpecifications] = useState(
    initial?.specifications ?? ""
  );
  const [tags, setTags] = useState(initial?.tags ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [unit, setUnit] = useState(initial?.unit ?? "");
  const [minPrice, setMinPrice] = useState(
    initial?.minPrice != null ? String(initial.minPrice) : ""
  );
  const [maxPrice, setMaxPrice] = useState(
    initial?.maxPrice != null ? String(initial.maxPrice) : ""
  );
  const [moq, setMoq] = useState(
    initial?.moq != null ? String(initial.moq) : ""
  );
  const [leadTime, setLeadTime] = useState(initial?.leadTime ?? "");
  const [shippingScope, setShippingScope] = useState(
    initial?.shippingScope ?? ""
  );
  const [status, setStatus] = useState<ListingStatus>(
    initial?.status ?? "ACTIVE"
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isEdit && businesses.length === 0) {
    return (
      <Card className="p-6">
        <div className="flex items-start gap-3 text-sm text-[var(--color-ink-muted)]">
          <Info className="h-5 w-5 shrink-0 text-[var(--color-brand)] mt-0.5" />
          <div>
            <p className="font-semibold text-[var(--color-ink)]">
              Register a business profile first
            </p>
            <p className="mt-1">
              Every product, raw material offer, or buy requirement is linked to
              a shop or company so buyers and suppliers always see complete
              company contact details.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  if (categories.length === 0 || currencies.length === 0) {
    return (
      <Card className="p-6">
        <div className="flex items-start gap-3 text-sm text-[var(--color-ink-muted)]">
          <Info className="h-5 w-5 shrink-0 text-[var(--color-verified)] mt-0.5" />
          <div>
            <p className="font-semibold text-[var(--color-ink)]">
              Categories or currencies have not been added yet
            </p>
            <p className="mt-1">
              Because A2Zmarket.disha does not hardcode industries or
              currencies, an admin needs to add at least one{" "}
              <strong>Category</strong> and one <strong>Currency</strong>{" "}
              before listings can be published.
            </p>
            {isAdmin ? (
              <Link href="/admin" className="mt-3 inline-block">
                <Button variant="outline" size="sm">
                  Go to Admin Console
                </Button>
              </Link>
            ) : (
              <p className="mt-2 text-xs">
                Site owner setup tip: promote your registered account to Admin
                with{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[var(--color-ink)]">
                  npm.cmd run make-admin -- your@email.com
                </code>{" "}
                and open <code>/admin</code>.
              </p>
            )}
          </div>
        </div>
      </Card>
    );
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    const payload = {
      ...(isEdit ? {} : { businessId }),
      categoryId,
      currencyId,
      type,
      title,
      description,
      specifications: specifications || null,
      tags: tags || null,
      imageUrl: imageUrl || null,
      unit,
      minPrice: minPrice !== "" ? Number(minPrice) : null,
      maxPrice: maxPrice !== "" ? Number(maxPrice) : null,
      moq: moq !== "" ? Number(moq) : null,
      leadTime: leadTime || null,
      shippingScope: shippingScope || null,
      status,
    };

    try {
      const url = isEdit ? `/api/listings/${initial!.id}` : "/api/listings";
      const res = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        const detailMsg = Array.isArray(data?.details)
          ? data.details.map((d: { message: string }) => d.message).join(". ")
          : null;
        throw new Error(detailMsg || data?.error || "Failed to save listing");
      }

      setSuccessMsg(
        isEdit
          ? "Listing updated successfully."
          : "Listing published successfully!"
      );
      if (!isEdit) {
        setTitle("");
        setDescription("");
        setSpecifications("");
        setTags("");
        setImageUrl("");
        setMinPrice("");
        setMaxPrice("");
        setMoq("");
        setLeadTime("");
        setShippingScope("");
      }
      onSuccess?.(data.listing.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save listing");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="p-6">
      <div className="mb-5 flex items-center gap-2.5">
        <PackagePlus className="h-5 w-5 text-[var(--color-brand)]" />
        <h2 className="text-lg font-semibold text-[var(--color-ink)]">
          {isEdit
            ? "Edit Listing"
            : type === "RAW_MATERIAL_SUPPLY"
            ? "Post Raw Material Supply"
            : type === "BUY_REQUIREMENT"
            ? "Post Buy Requirement (Looking to Buy)"
            : "Post Finished Product for Sale"}
        </h2>
      </div>

      {error ? (
        <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      ) : null}
      {successMsg ? (
        <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="lst-type" className="app-label">
              Listing Type *
            </label>
            <select
              id="lst-type"
              value={type}
              onChange={(e) => setType(e.target.value as ListingType)}
              className="app-input bg-white"
            >
              <option value="PRODUCT_FOR_SALE">Product for Sale</option>
              <option value="RAW_MATERIAL_SUPPLY">Raw Material Supply</option>
              <option value="BUY_REQUIREMENT">
                Buy Requirement (Looking to Buy)
              </option>
            </select>
          </div>

          {!isEdit ? (
            <div>
              <label htmlFor="lst-business" className="app-label">
                Shop / Company *
              </label>
              <select
                id="lst-business"
                required
                value={businessId}
                onChange={(e) => setBusinessId(e.target.value)}
                className="app-input bg-white"
              >
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label htmlFor="lst-status" className="app-label">
                Status
              </label>
              <select
                id="lst-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ListingStatus)}
                className="app-input bg-white"
              >
                <option value="ACTIVE">Active</option>
                <option value="PAUSED">Paused</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="lst-category" className="app-label">
              Industry / Category *
            </label>
            <select
              id="lst-category"
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="app-input bg-white"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="lst-currency" className="app-label">
              Currency *
            </label>
            <select
              id="lst-currency"
              required
              value={currencyId}
              onChange={(e) => setCurrencyId(e.target.value)}
              className="app-input bg-white"
            >
              {currencies.map((cur) => (
                <option key={cur.id} value={cur.id}>
                  {cur.code} ({cur.symbol}) — {cur.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="lst-title" className="app-label">
            Title *
          </label>
          <input
            id="lst-title"
            type="text"
            required
            minLength={3}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Clear product, raw material, or buyer demand title"
            className="app-input"
          />
        </div>

        <div>
          <label htmlFor="lst-desc" className="app-label">
            Description *
          </label>
          <textarea
            id="lst-desc"
            required
            minLength={10}
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Include quality, packaging, usage, and order details..."
            className="app-input resize-y"
          />
        </div>

        <div>
          <label htmlFor="lst-specs" className="app-label">
            Technical Specifications (optional)
          </label>
          <textarea
            id="lst-specs"
            rows={3}
            value={specifications}
            onChange={(e) => setSpecifications(e.target.value)}
            placeholder="Dimensions, grade, purity, material composition, compliance..."
            className="app-input resize-y"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="lst-unit" className="app-label">
              Unit *
            </label>
            <input
              id="lst-unit"
              type="text"
              required
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="kg, ton, piece..."
              className="app-input"
            />
          </div>
          <div>
            <label htmlFor="lst-min-price" className="app-label">
              Min Price
            </label>
            <input
              id="lst-min-price"
              type="number"
              min="0"
              step="any"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Optional"
              className="app-input"
            />
          </div>
          <div>
            <label htmlFor="lst-max-price" className="app-label">
              Max Price
            </label>
            <input
              id="lst-max-price"
              type="number"
              min="0"
              step="any"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Optional"
              className="app-input"
            />
          </div>
          <div>
            <label htmlFor="lst-moq" className="app-label">
              Minimum Order (MOQ)
            </label>
            <input
              id="lst-moq"
              type="number"
              min="1"
              step="1"
              value={moq}
              onChange={(e) => setMoq(e.target.value)}
              placeholder="Optional"
              className="app-input"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="lst-lead" className="app-label">
              Lead Time (optional)
            </label>
            <input
              id="lst-lead"
              type="text"
              value={leadTime}
              onChange={(e) => setLeadTime(e.target.value)}
              placeholder="e.g. 7–14 business days"
              className="app-input"
            />
          </div>
          <div>
            <label htmlFor="lst-shipping" className="app-label">
              Shipping / Delivery Scope (optional)
            </label>
            <input
              id="lst-shipping"
              type="text"
              value={shippingScope}
              onChange={(e) => setShippingScope(e.target.value)}
              placeholder="e.g. Worldwide, FOB, Domestic"
              className="app-input"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="lst-tags" className="app-label">
              Keywords / Tags (comma-separated)
            </label>
            <input
              id="lst-tags"
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Helps match buyers & suppliers"
              className="app-input"
            />
          </div>
          <div>
            <label htmlFor="lst-image" className="app-label">
              Image URL (optional)
            </label>
            <input
              id="lst-image"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="app-input"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button
            type="submit"
            variant={
              type === "RAW_MATERIAL_SUPPLY"
                ? "buy"
                : type === "BUY_REQUIREMENT"
                ? "sell"
                : "primary"
            }
            disabled={submitting}
          >
            {submitting
              ? "Saving..."
              : isEdit
              ? "Save Listing Changes"
              : "Publish Listing"}
          </Button>
          {onCancel ? (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          ) : null}
        </div>
      </form>
    </Card>
  );
}

