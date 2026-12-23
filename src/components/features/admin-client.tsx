"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Coins,
  Download,
  ExternalLink,
  FolderKanban,
  Package,
  Star,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { getListingTypeMeta } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import type { BusinessStatus, ListingStatus, ListingType } from "@/types";

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  listingCount: number;
}

export interface AdminCurrency {
  id: string;
  code: string;
  name: string;
  symbol: string;
  isActive: boolean;
  listingCount: number;
}

export interface AdminBusiness {
  id: string;
  name: string;
  slug: string;
  city: string;
  country: string;
  email: string;
  ownerName: string;
  isVerified: boolean;
  isFeatured: boolean;
  status: BusinessStatus;
  listingCount: number;
}

export interface AdminListing {
  id: string;
  title: string;
  type: ListingType;
  status: ListingStatus;
  businessName: string;
  categoryName: string;
  currencyCode: string;
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  businessCount: number;
  createdAt: string;
}

interface AdminClientProps {
  categories: AdminCategory[];
  currencies: AdminCurrency[];
  businesses: AdminBusiness[];
  listings: AdminListing[];
  users: AdminUserRow[];
}

type AdminTab =
  | "categories"
  | "currencies"
  | "businesses"
  | "listings"
  | "import"
  | "users";

type ImportEntity = "businesses" | "categories" | "currencies" | "listings";

const csvHeaders: Record<ImportEntity, string> = {
  categories: "name,description",
  currencies: "code,name,symbol,isActive",
  businesses:
    "name,tagline,description,businessTypes,phone,email,website,whatsapp,addressLine,city,stateRegion,postalCode,country,taxId,certifications,paymentTerms,shippingTerms,isVerified,isFeatured",
  listings:
    "businessName,categoryName,currencyCode,type,title,description,specifications,tags,unit,minPrice,maxPrice,moq,leadTime,shippingScope",
};

export function AdminClient({
  categories,
  currencies,
  businesses,
  listings,
  users,
}: AdminClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("categories");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Category form state
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  // Currency form state
  const [curCode, setCurCode] = useState("");
  const [curName, setCurName] = useState("");
  const [curSymbol, setCurSymbol] = useState("");

  // Search filter inside Businesses tab
  const [bizFilter, setBizFilter] = useState("");

  // Import state
  const [importEntity, setImportEntity] = useState<ImportEntity>("businesses");
  const [importFormat, setImportFormat] = useState<"csv" | "json">("csv");
  const [importContent, setImportContent] = useState("");
  const [importResult, setImportResult] = useState<{
    totalRows: number;
    imported: number;
    skipped: number;
    errors: Array<{ row: number; message: string }>;
  } | null>(null);

  async function runAction(fn: () => Promise<void>) {
    setBusy(true);
    setFeedback(null);
    try {
      await fn();
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Action failed",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleAddCategory(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    await runAction(async () => {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: catName,
          description: catDesc || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Could not add category");
      setCatName("");
      setCatDesc("");
      setFeedback({ type: "ok", text: `Added category "${data.category.name}".` });
    });
  }

  async function handleDeleteCategory(id: string, name: string) {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    await runAction(async () => {
      const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Could not delete category");
      setFeedback({ type: "ok", text: `Deleted category "${name}".` });
    });
  }

  async function handleAddCurrency(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    await runAction(async () => {
      const res = await fetch("/api/currencies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: curCode.toUpperCase(),
          name: curName,
          symbol: curSymbol,
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Could not add currency");
      setCurCode("");
      setCurName("");
      setCurSymbol("");
      setFeedback({ type: "ok", text: `Added currency "${data.currency.code}".` });
    });
  }

  async function handleToggleCurrency(id: string, isActive: boolean) {
    await runAction(async () => {
      const res = await fetch(`/api/currencies/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Could not update currency");
      setFeedback({ type: "ok", text: "Currency updated." });
    });
  }

  async function handleDeleteCurrency(id: string, code: string) {
    if (!window.confirm(`Delete currency "${code}"?`)) return;
    await runAction(async () => {
      const res = await fetch(`/api/currencies/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Could not delete currency");
      setFeedback({ type: "ok", text: `Deleted currency "${code}".` });
    });
  }

  async function handleUpdateBusiness(
    id: string,
    patch: { isVerified?: boolean; isFeatured?: boolean; status?: BusinessStatus }
  ) {
    await runAction(async () => {
      const res = await fetch(`/api/businesses/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Could not update business");
      setFeedback({ type: "ok", text: "Business updated." });
    });
  }

  async function handleDeleteBusiness(id: string, name: string) {
    if (!window.confirm(`Delete "${name}" and all its listings?`)) return;
    await runAction(async () => {
      const res = await fetch(`/api/businesses/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Could not delete business");
      }
      setFeedback({ type: "ok", text: `Deleted "${name}".` });
    });
  }

  async function handleListingStatus(id: string, status: ListingStatus) {
    await runAction(async () => {
      const res = await fetch(`/api/listings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Could not update listing");
      setFeedback({ type: "ok", text: `Listing status set to ${status}.` });
    });
  }

  async function handleDeleteListing(id: string, title: string) {
    if (!window.confirm(`Delete listing "${title}"?`)) return;
    await runAction(async () => {
      const res = await fetch(`/api/listings/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Could not delete listing");
      }
      setFeedback({ type: "ok", text: `Deleted listing "${title}".` });
    });
  }

  function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.name.toLowerCase().endsWith(".json")) {
      setImportFormat("json");
    } else {
      setImportFormat("csv");
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImportContent(String(reader.result || ""));
    };
    reader.readAsText(file);
  }

  function handleDownloadTemplate() {
    const header = csvHeaders[importEntity] + "\n";
    const blob = new Blob([header], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${importEntity}-template.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleRunImport(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setImportResult(null);
    await runAction(async () => {
      const res = await fetch("/api/admin/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: importEntity,
          format: importFormat,
          content: importContent,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Import failed");
      setImportResult(data);
      setFeedback({
        type: "ok",
        text: `Import finished: ${data.imported} imported, ${data.skipped} skipped.`,
      });
    });
  }

  const filteredBusinesses = bizFilter.trim()
    ? businesses.filter((b) =>
        `${b.name} ${b.city} ${b.country} ${b.email}`
          .toLowerCase()
          .includes(bizFilter.trim().toLowerCase())
      )
    : businesses;

  const navItems: Array<{
    id: AdminTab;
    label: string;
    count: number | null;
    icon: typeof FolderKanban;
  }> = [
    { id: "categories", label: "Categories", count: categories.length, icon: FolderKanban },
    { id: "currencies", label: "Currencies", count: currencies.length, icon: Coins },
    { id: "businesses", label: "Businesses", count: businesses.length, icon: Building2 },
    { id: "listings", label: "Listings", count: listings.length, icon: Package },
    { id: "import", label: "Bulk Import", count: null, icon: Upload },
    { id: "users", label: "Users", count: users.length, icon: Users },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-[var(--color-border)] pb-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer",
                active
                  ? "bg-[var(--color-ink)] text-white"
                  : "text-[var(--color-ink-muted)] hover:bg-slate-100 hover:text-[var(--color-ink)]"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
              {item.count != null ? (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-xs",
                    active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                  )}
                >
                  {item.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {feedback ? (
        <div
          className={cn(
            "flex items-center gap-2.5 rounded-lg border px-4 py-3 text-sm",
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          )}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      ) : null}

      {/* CATEGORIES TAB */}
      {tab === "categories" ? (
        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <Card className="p-5 h-fit">
            <h2 className="text-base font-semibold text-[var(--color-ink)]">
              Add Industry / Category
            </h2>
            <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
              All industries are managed here dynamically — nothing is hardcoded.
            </p>
            <form onSubmit={handleAddCategory} className="mt-4 space-y-3">
              <div>
                <label htmlFor="cat-name" className="app-label">
                  Name *
                </label>
                <input
                  id="cat-name"
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Textiles, Packaging, Electronics..."
                  className="app-input"
                />
              </div>
              <div>
                <label htmlFor="cat-desc" className="app-label">
                  Description (optional)
                </label>
                <textarea
                  id="cat-desc"
                  rows={3}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Short description shown on industry cards..."
                  className="app-input resize-y"
                />
              </div>
              <Button type="submit" className="w-full" disabled={busy}>
                Add Category
              </Button>
            </form>
          </Card>

          <div className="space-y-3">
            {categories.length > 0 ? (
              categories.map((cat) => (
                <Card
                  key={cat.id}
                  className="flex items-center justify-between gap-3 p-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[var(--color-ink)]">
                        {cat.name}
                      </span>
                      <Badge variant="neutral">
                        {cat.listingCount}{" "}
                        {cat.listingCount === 1 ? "listing" : "listings"}
                      </Badge>
                    </div>
                    {cat.description ? (
                      <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                        {cat.description}
                      </p>
                    ) : null}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={busy || cat.listingCount > 0}
                    title={
                      cat.listingCount > 0
                        ? "Remove attached listings first"
                        : "Delete category"
                    }
                    onClick={() => handleDeleteCategory(cat.id, cat.name)}
                    className="text-[var(--color-danger)] hover:bg-red-50 hover:text-[var(--color-danger)]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </Card>
              ))
            ) : (
              <EmptyState
                icon={<FolderKanban className="h-6 w-6" />}
                title="No categories yet"
                description="Add your first industry on the left (or use Bulk Import) so businesses can categorize products and raw materials."
              />
            )}
          </div>
        </div>
      ) : null}

      {/* CURRENCIES TAB */}
      {tab === "currencies" ? (
        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <Card className="p-5 h-fit">
            <h2 className="text-base font-semibold text-[var(--color-ink)]">
              Add Global Currency
            </h2>
            <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
              Supports multi-currency listings globally.
            </p>
            <form onSubmit={handleAddCurrency} className="mt-4 space-y-3">
              <div>
                <label htmlFor="cur-code" className="app-label">
                  ISO Code *
                </label>
                <input
                  id="cur-code"
                  type="text"
                  required
                  value={curCode}
                  onChange={(e) => setCurCode(e.target.value.toUpperCase())}
                  placeholder="e.g. USD, EUR, INR, GBP"
                  className="app-input"
                />
              </div>
              <div>
                <label htmlFor="cur-name" className="app-label">
                  Currency Name *
                </label>
                <input
                  id="cur-name"
                  type="text"
                  required
                  value={curName}
                  onChange={(e) => setCurName(e.target.value)}
                  placeholder="e.g. US Dollar"
                  className="app-input"
                />
              </div>
              <div>
                <label htmlFor="cur-symbol" className="app-label">
                  Symbol *
                </label>
                <input
                  id="cur-symbol"
                  type="text"
                  required
                  value={curSymbol}
                  onChange={(e) => setCurSymbol(e.target.value)}
                  placeholder="e.g. $, €, ₹, £"
                  className="app-input"
                />
              </div>
              <Button type="submit" className="w-full" disabled={busy}>
                Add Currency
              </Button>
            </form>
          </Card>

          <div className="space-y-3">
            {currencies.length > 0 ? (
              currencies.map((cur) => (
                <Card
                  key={cur.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[var(--color-ink)]">
                        {cur.code} ({cur.symbol})
                      </span>
                      <span className="text-sm text-[var(--color-ink-muted)]">
                        {cur.name}
                      </span>
                      <Badge variant={cur.isActive ? "buy" : "neutral"}>
                        {cur.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                      Used by {cur.listingCount}{" "}
                      {cur.listingCount === 1 ? "listing" : "listings"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      onClick={() => handleToggleCurrency(cur.id, !cur.isActive)}
                    >
                      {cur.isActive ? "Disable" : "Enable"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busy || cur.listingCount > 0}
                      onClick={() => handleDeleteCurrency(cur.id, cur.code)}
                      className="text-[var(--color-danger)] hover:bg-red-50 hover:text-[var(--color-danger)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))
            ) : (
              <EmptyState
                icon={<Coins className="h-6 w-6" />}
                title="No currencies added yet"
                description="Add global currencies like USD, EUR, or INR so listings can display real multi-currency prices."
              />
            )}
          </div>
        </div>
      ) : null}

      {/* BUSINESSES TAB */}
      {tab === "businesses" ? (
        <div className="space-y-4">
          <input
            type="text"
            value={bizFilter}
            onChange={(e) => setBizFilter(e.target.value)}
            placeholder="Filter businesses by name, city, country, or email..."
            className="app-input max-w-md"
          />

          {filteredBusinesses.length > 0 ? (
            <div className="space-y-3">
              {filteredBusinesses.map((biz) => (
                <Card
                  key={biz.id}
                  className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/businesses/${biz.slug}`}
                        className="font-semibold text-[var(--color-ink)] hover:text-[var(--color-brand)] inline-flex items-center gap-1"
                      >
                        {biz.name}
                        <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                      </Link>
                      {biz.isVerified ? (
                        <Badge variant="verified">
                          <BadgeCheck className="h-3 w-3" />
                          Verified
                        </Badge>
                      ) : null}
                      {biz.isFeatured ? (
                        <Badge variant="brand">Featured</Badge>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                      {biz.city}, {biz.country} · Owner: {biz.ownerName} ·{" "}
                      {biz.email} · {biz.listingCount} listings
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button
                      variant={biz.isVerified ? "secondary" : "outline"}
                      size="sm"
                      disabled={busy}
                      onClick={() =>
                        handleUpdateBusiness(biz.id, {
                          isVerified: !biz.isVerified,
                        })
                      }
                    >
                      <BadgeCheck className="h-3.5 w-3.5" />
                      {biz.isVerified ? "Verified" : "Verify"}
                    </Button>
                    <Button
                      variant={biz.isFeatured ? "primary" : "outline"}
                      size="sm"
                      disabled={busy}
                      onClick={() =>
                        handleUpdateBusiness(biz.id, {
                          isFeatured: !biz.isFeatured,
                        })
                      }
                    >
                      <Star className="h-3.5 w-3.5" />
                      {biz.isFeatured ? "Featured" : "Feature"}
                    </Button>
                    <select
                      value={biz.status}
                      disabled={busy}
                      aria-label="Business status"
                      onChange={(e) =>
                        handleUpdateBusiness(biz.id, {
                          status: e.target.value as BusinessStatus,
                        })
                      }
                      className="app-input h-9 w-auto py-1 text-xs bg-white"
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="PENDING">Pending</option>
                      <option value="SUSPENDED">Suspended</option>
                    </select>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => handleDeleteBusiness(biz.id, biz.name)}
                      className="text-[var(--color-danger)] hover:bg-red-50 hover:text-[var(--color-danger)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Building2 className="h-6 w-6" />}
              title="No businesses found"
              description="Registered or bulk-imported shops and companies appear here for verification and moderation."
            />
          )}
        </div>
      ) : null}

      {/* LISTINGS TAB */}
      {tab === "listings" ? (
        listings.length > 0 ? (
          <div className="space-y-3">
            {listings.map((item) => {
              const meta = getListingTypeMeta(item.type);
              return (
                <Card
                  key={item.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={meta.variant}>{meta.shortLabel}</Badge>
                      <span className="text-xs text-[var(--color-ink-muted)]">
                        {item.categoryName} · {item.currencyCode}
                      </span>
                    </div>
                    <Link
                      href={`/listings/${item.id}`}
                      className="mt-1 block font-semibold text-[var(--color-ink)] hover:text-[var(--color-brand)]"
                    >
                      {item.title}
                    </Link>
                    <p className="text-xs text-[var(--color-ink-muted)]">
                      {item.businessName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={item.status}
                      disabled={busy}
                      aria-label="Listing status"
                      onChange={(e) =>
                        handleListingStatus(
                          item.id,
                          e.target.value as ListingStatus
                        )
                      }
                      className="app-input h-9 w-auto py-1 text-xs bg-white"
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="PAUSED">Paused</option>
                      <option value="CLOSED">Closed</option>
                    </select>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => handleDeleteListing(item.id, item.title)}
                      className="text-[var(--color-danger)] hover:bg-red-50 hover:text-[var(--color-danger)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={<Package className="h-6 w-6" />}
            title="No listings yet"
            description="Products, raw material offers, and buy requirements posted by businesses appear here."
          />
        )
      ) : null}

      {/* BULK IMPORT TAB */}
      {tab === "import" ? (
        <Card className="p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-[var(--color-ink)]">
              Bulk Import Real Data (CSV or JSON)
            </h2>
            <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
              Upload up to 500 records per batch. Every row is validated before
              saving to the database.
            </p>
          </div>

          <form onSubmit={handleRunImport} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="imp-entity" className="app-label">
                  What to Import
                </label>
                <select
                  id="imp-entity"
                  value={importEntity}
                  onChange={(e) =>
                    setImportEntity(e.target.value as ImportEntity)
                  }
                  className="app-input bg-white"
                >
                  <option value="categories">Categories / Industries</option>
                  <option value="currencies">Currencies</option>
                  <option value="businesses">Businesses / Shops</option>
                  <option value="listings">
                    Listings (Products / Raw Materials / Demands)
                  </option>
                </select>
              </div>

              <div>
                <label htmlFor="imp-format" className="app-label">
                  Format
                </label>
                <select
                  id="imp-format"
                  value={importFormat}
                  onChange={(e) =>
                    setImportFormat(e.target.value as "csv" | "json")
                  }
                  className="app-input bg-white"
                >
                  <option value="csv">CSV</option>
                  <option value="json">JSON Array</option>
                </select>
              </div>
            </div>

            <div className="rounded-lg bg-slate-50 p-3.5 text-xs text-[var(--color-ink-muted)] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[var(--color-ink)]">
                  Expected CSV Headers:
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadTemplate}
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Blank CSV Header
                </Button>
              </div>
              <code className="block break-all rounded bg-white p-2 border border-[var(--color-border)] text-[var(--color-ink)]">
                {csvHeaders[importEntity]}
              </code>
              {importEntity === "businesses" ? (
                <p>
                  Tip: separate multiple <code>businessTypes</code> with{" "}
                  <code>;</code> (for example: <code>Manufacturer;Exporter</code>).
                </p>
              ) : null}
              {importEntity === "listings" ? (
                <p>
                  Tip: <code>type</code> must be{" "}
                  <code>PRODUCT_FOR_SALE</code>,{" "}
                  <code>RAW_MATERIAL_SUPPLY</code>, or{" "}
                  <code>BUY_REQUIREMENT</code>. Referenced business, category,
                  and currency code must already exist.
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="imp-file" className="app-label">
                Upload .csv or .json File (optional)
              </label>
              <input
                id="imp-file"
                type="file"
                accept=".csv,.json,text/csv,application/json"
                onChange={handleFileUpload}
                className="app-input bg-white"
              />
            </div>

            <div>
              <label htmlFor="imp-content" className="app-label">
                Or Paste CSV / JSON Content *
              </label>
              <textarea
                id="imp-content"
                required
                rows={8}
                value={importContent}
                onChange={(e) => setImportContent(e.target.value)}
                placeholder={
                  importFormat === "csv"
                    ? csvHeaders[importEntity]
                    : '[{ ... }]'
                }
                className="app-input font-mono text-xs resize-y"
              />
            </div>

            <Button type="submit" disabled={busy || !importContent.trim()}>
              <Upload className="h-4 w-4" />
              {busy ? "Importing..." : "Run Bulk Import"}
            </Button>
          </form>

          {importResult ? (
            <div className="space-y-3 border-t border-[var(--color-border)] pt-4 text-sm">
              <p>
                Total rows: <strong>{importResult.totalRows}</strong> · Imported:{" "}
                <strong className="text-emerald-700">
                  {importResult.imported}
                </strong>{" "}
                · Skipped:{" "}
                <strong className="text-amber-700">
                  {importResult.skipped}
                </strong>
              </p>
              {importResult.errors.length > 0 ? (
                <div className="max-h-48 overflow-y-auto rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 space-y-1">
                  {importResult.errors.map((err, idx) => (
                    <p key={idx}>
                      <strong>Row {err.row}:</strong> {err.message}
                    </p>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </Card>
      ) : null}

      {/* USERS TAB */}
      {tab === "users" ? (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--color-border)] bg-slate-50 text-xs uppercase text-[var(--color-ink-muted)]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Businesses</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium text-[var(--color-ink)]">
                    {u.name}
                  </td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">
                    {u.email}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={u.role === "ADMIN" ? "verified" : "neutral"}>
                      {u.role}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">
                    {u.businessCount}
                  </td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">
                    {new Date(u.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : null}
    </div>
  );
}

