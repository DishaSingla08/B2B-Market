"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
  Building2,
  AlertCircle,
  PlusCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  BusinessCard,
  type BusinessCardData,
} from "@/components/features/business-card";

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

function SkeletonCards() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="h-48 animate-pulse rounded-xl border border-[var(--color-border)] bg-white p-5"
        >
          <div className="flex items-start gap-3">
            <div className="h-12 w-12 rounded-xl bg-slate-200" />
            <div className="flex-1">
              <div className="h-5 w-2/3 rounded bg-slate-200" />
              <div className="mt-2 h-3.5 w-1/2 rounded bg-slate-100" />
            </div>
          </div>
          <div className="mt-4 h-4 w-full rounded bg-slate-100" />
          <div className="mt-2 h-4 w-3/4 rounded bg-slate-100" />
          <div className="mt-6 h-4 w-1/3 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function BusinessExplorer() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [country, setCountry] = useState(searchParams.get("country") || "");
  const [city, setCity] = useState(searchParams.get("city") || "");
  const [businessType, setBusinessType] = useState(
    searchParams.get("businessType") || ""
  );
  const [verified, setVerified] = useState(
    searchParams.get("verified") === "true"
  );
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [page, setPage] = useState(
    Math.max(1, Number(searchParams.get("page") || "1") || 1)
  );
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [countries, setCountries] = useState<string[]>([]);
  const [businessTypes, setBusinessTypes] = useState<string[]>([]);

  const [businesses, setBusinesses] = useState<BusinessCardData[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/stats")
      .then((r) => r.json())
      .then((statsData) => {
        if (!active) return;
        if (Array.isArray(statsData?.filters?.countries)) {
          setCountries(statsData.filters.countries);
        }
        if (Array.isArray(statsData?.filters?.businessTypes)) {
          setBusinessTypes(statsData.filters.businessTypes);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const syncUrlAndFetch = useCallback(
    async (
      overrides?: Partial<{
        q: string;
        country: string;
        city: string;
        businessType: string;
        verified: boolean;
        sort: string;
        page: number;
      }>
    ) => {
      const next = {
        q: overrides?.q ?? q,
        country: overrides?.country ?? country,
        city: overrides?.city ?? city,
        businessType: overrides?.businessType ?? businessType,
        verified: overrides?.verified ?? verified,
        sort: overrides?.sort ?? sort,
        page: overrides?.page ?? page,
      };

      const urlParams = new URLSearchParams();
      if (next.q.trim()) urlParams.set("q", next.q.trim());
      if (next.country.trim()) urlParams.set("country", next.country.trim());
      if (next.city.trim()) urlParams.set("city", next.city.trim());
      if (next.businessType) urlParams.set("businessType", next.businessType);
      if (next.verified) urlParams.set("verified", "true");
      if (next.sort && next.sort !== "newest") urlParams.set("sort", next.sort);
      if (next.page > 1) urlParams.set("page", String(next.page));

      const qs = urlParams.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });

      const apiParams = new URLSearchParams(urlParams);
      apiParams.set("sort", next.sort);
      apiParams.set("page", String(next.page));
      apiParams.set("limit", "12");

      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/businesses?${apiParams.toString()}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || "Failed to load businesses");
        }
        setBusinesses(data.businesses || []);
        setPagination(
          data.pagination || { page: 1, limit: 12, total: 0, totalPages: 1 }
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not load businesses"
        );
        setBusinesses([]);
      } finally {
        setLoading(false);
      }
    },
    [q, country, city, businessType, verified, sort, page, pathname, router]
  );

  useEffect(() => {
    void syncUrlAndFetch();
    // Initial load based on URL query parameters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSearchSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPage(1);
    void syncUrlAndFetch({ page: 1 });
  }

  function handleResetFilters() {
    setQ("");
    setCountry("");
    setCity("");
    setBusinessType("");
    setVerified(false);
    setSort("newest");
    setPage(1);
    void syncUrlAndFetch({
      q: "",
      country: "",
      city: "",
      businessType: "",
      verified: false,
      sort: "newest",
      page: 1,
    });
  }

  const activeFilterCount = [
    country,
    city,
    businessType,
    verified ? "true" : "",
  ].filter(Boolean).length;

  const filterForm = (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[var(--color-ink)]">
          Filters
          {activeFilterCount > 0 ? (
            <Badge variant="brand" className="ml-2">
              {activeFilterCount}
            </Badge>
          ) : null}
        </h2>
        {activeFilterCount > 0 || q ? (
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-brand)] hover:underline cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        ) : null}
      </div>

      <div>
        <label htmlFor="biz-country" className="app-label">
          Country
        </label>
        {countries.length > 0 ? (
          <select
            id="biz-country"
            value={country}
            onChange={(e) => {
              const v = e.target.value;
              setCountry(v);
              setPage(1);
              void syncUrlAndFetch({ country: v, page: 1 });
            }}
            className="app-input bg-white"
          >
            <option value="">All countries</option>
            {countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        ) : (
          <input
            id="biz-country"
            type="text"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="Any country"
            className="app-input"
          />
        )}
      </div>

      <div>
        <label htmlFor="biz-city" className="app-label">
          City / Region
        </label>
        <input
          id="biz-city"
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Search city..."
          className="app-input"
        />
      </div>

      <div>
        <label htmlFor="biz-type" className="app-label">
          Business Type
        </label>
        {businessTypes.length > 0 ? (
          <select
            id="biz-type"
            value={businessType}
            onChange={(e) => {
              const v = e.target.value;
              setBusinessType(v);
              setPage(1);
              void syncUrlAndFetch({ businessType: v, page: 1 });
            }}
            className="app-input bg-white"
          >
            <option value="">All types</option>
            {businessTypes.map((bt) => (
              <option key={bt} value={bt}>
                {bt}
              </option>
            ))}
          </select>
        ) : (
          <input
            id="biz-type"
            type="text"
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            placeholder="e.g. Manufacturer, Retailer..."
            className="app-input"
          />
        )}
      </div>

      <label className="flex items-center gap-2.5 rounded-lg border border-[var(--color-border)] bg-slate-50 px-3 py-2.5 text-sm text-[var(--color-ink)] cursor-pointer">
        <input
          type="checkbox"
          checked={verified}
          onChange={(e) => {
            const v = e.target.checked;
            setVerified(v);
            setPage(1);
            void syncUrlAndFetch({ verified: v, page: 1 });
          }}
          className="h-4 w-4 rounded border-slate-300 text-[var(--color-brand)]"
        />
        Verified businesses only
      </label>

      <Button
        type="button"
        variant="primary"
        className="w-full"
        onClick={() => {
          setPage(1);
          setMobileFiltersOpen(false);
          void syncUrlAndFetch({ page: 1 });
        }}
      >
        Apply Filters
      </Button>
    </div>
  );

  return (
    <div className="app-container py-8 sm:py-10">
      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-xs lg:flex-row lg:items-center">
        <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search shop name, company, product, or city..."
              className="app-input pl-10"
            />
          </div>
          <Button type="submit" variant="primary">
            Search
          </Button>
        </form>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="lg:hidden"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
          </Button>

          <select
            value={sort}
            onChange={(e) => {
              const v = e.target.value;
              setSort(v);
              setPage(1);
              void syncUrlAndFetch({ sort: v, page: 1 });
            }}
            aria-label="Sort businesses"
            className="app-input w-auto min-w-[175px] bg-white"
          >
            <option value="newest">Sort: Newest</option>
            <option value="verified_first">Verified First</option>
            <option value="rating">Highest Rated</option>
            <option value="name_asc">Name: A–Z</option>
            <option value="name_desc">Name: Z–A</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[270px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-xs">
            {filterForm}
          </div>
        </aside>

        {mobileFiltersOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-900/40"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <div className="relative z-10 ml-auto h-full w-full max-w-xs overflow-y-auto bg-white p-5 shadow-xl">
              <div className="mb-4 flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                <span className="text-base font-semibold text-[var(--color-ink)]">
                  Refine Directory
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="rounded-lg p-1.5 hover:bg-slate-100"
                  aria-label="Close filters"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {filterForm}
            </div>
          </div>
        ) : null}

        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--color-ink-muted)]">
            <p>
              {loading ? (
                "Loading global directory..."
              ) : (
                <>
                  Showing{" "}
                  <strong className="text-[var(--color-ink)]">
                    {businesses.length}
                  </strong>{" "}
                  of{" "}
                  <strong className="text-[var(--color-ink)]">
                    {pagination.total}
                  </strong>{" "}
                  {pagination.total === 1 ? "business" : "businesses"}
                </>
              )}
            </p>
            <Link
              href="/post"
              className="inline-flex items-center gap-1 font-medium text-[var(--color-brand)] hover:underline"
            >
              <PlusCircle className="h-4 w-4" />
              Register Your Business
            </Link>
          </div>

          {error ? (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Unable to load directory</p>
                <p className="mt-0.5">{error}</p>
              </div>
            </div>
          ) : loading ? (
            <SkeletonCards />
          ) : businesses.length > 0 ? (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {businesses.map((biz) => (
                  <BusinessCard key={biz.id} business={biz} />
                ))}
              </div>

              {pagination.totalPages > 1 ? (
                <div className="mt-8 flex items-center justify-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => {
                      const nextPage = Math.max(1, page - 1);
                      setPage(nextPage);
                      void syncUrlAndFetch({ page: nextPage });
                    }}
                  >
                    Previous
                  </Button>
                  <span className="text-sm text-[var(--color-ink-muted)]">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= pagination.totalPages}
                    onClick={() => {
                      const nextPage = Math.min(pagination.totalPages, page + 1);
                      setPage(nextPage);
                      void syncUrlAndFetch({ page: nextPage });
                    }}
                  >
                    Next
                  </Button>
                </div>
              ) : null}
            </>
          ) : (
            <EmptyState
              icon={<Building2 className="h-6 w-6" />}
              title={
                q || activeFilterCount > 0
                  ? "No matching businesses found"
                  : "No shops or companies registered yet"
              }
              description={
                q || activeFilterCount > 0
                  ? "Try clearing filters or using a broader search term."
                  : "All directory entries come live from the database. Register the first business profile with complete contact details and catalog."
              }
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  {q || activeFilterCount > 0 ? (
                    <Button variant="outline" onClick={handleResetFilters}>
                      Clear Filters
                    </Button>
                  ) : null}
                  <Link href="/post">
                    <Button variant="primary">
                      <PlusCircle className="h-4 w-4" />
                      Register Your Business
                    </Button>
                  </Link>
                </div>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}

