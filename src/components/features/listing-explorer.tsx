"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
  PackageSearch,
  Store,
  AlertCircle,
  PlusCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  ListingCard,
  type ListingCardData,
} from "@/components/features/listing-card";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

interface CurrencyOption {
  id: string;
  code: string;
  symbol: string;
  name: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ListingExplorerProps {
  mode: "markets" | "raw-materials";
}

function SkeletonCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="h-56 animate-pulse rounded-xl border border-[var(--color-border)] bg-white p-5"
        >
          <div className="flex justify-between">
            <div className="h-5 w-24 rounded-full bg-slate-200" />
            <div className="h-4 w-20 rounded bg-slate-200" />
          </div>
          <div className="mt-4 h-5 w-4/5 rounded bg-slate-200" />
          <div className="mt-2 h-4 w-full rounded bg-slate-100" />
          <div className="mt-1 h-4 w-2/3 rounded bg-slate-100" />
          <div className="mt-6 h-12 w-full rounded-lg bg-slate-100" />
          <div className="mt-4 h-4 w-1/2 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function ListingExplorer({ mode }: ListingExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isRaw = mode === "raw-materials";

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [marketType, setMarketType] = useState(
    isRaw
      ? "RAW_MATERIAL_SUPPLY"
      : searchParams.get("type") || "BUY_REQUIREMENT"
  );
  const [categorySlug, setCategorySlug] = useState(
    searchParams.get("category") || ""
  );
  const [country, setCountry] = useState(searchParams.get("country") || "");
  const [city, setCity] = useState(searchParams.get("city") || "");
  const [businessType, setBusinessType] = useState(
    searchParams.get("businessType") || ""
  );
  const [currencyId, setCurrencyId] = useState(
    searchParams.get("currencyId") || ""
  );
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [maxMoq, setMaxMoq] = useState(searchParams.get("maxMoq") || "");
  const [verified, setVerified] = useState(
    searchParams.get("verified") === "true"
  );
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [page, setPage] = useState(
    Math.max(1, Number(searchParams.get("page") || "1") || 1)
  );

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [currencies, setCurrencies] = useState<CurrencyOption[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [businessTypes, setBusinessTypes] = useState<string[]>([]);

  const [listings, setListings] = useState<ListingCardData[]>([]);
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
    Promise.all([
      fetch("/api/categories").then((r) => r.json()),
      fetch("/api/currencies").then((r) => r.json()),
      fetch("/api/stats").then((r) => r.json()),
    ])
      .then(([catData, curData, statsData]) => {
        if (!active) return;
        if (Array.isArray(catData?.categories)) setCategories(catData.categories);
        if (Array.isArray(curData?.currencies)) setCurrencies(curData.currencies);
        if (Array.isArray(statsData?.filters?.countries)) {
          setCountries(statsData.filters.countries);
        }
        if (Array.isArray(statsData?.filters?.businessTypes)) {
          setBusinessTypes(statsData.filters.businessTypes);
        }
      })
      .catch(() => {
        // Filter dropdowns stay usable with text inputs even if metadata fetch fails
      });
    return () => {
      active = false;
    };
  }, []);

  const syncUrlAndFetch = useCallback(
    async (overrides?: Partial<{
      q: string;
      marketType: string;
      categorySlug: string;
      country: string;
      city: string;
      businessType: string;
      currencyId: string;
      minPrice: string;
      maxPrice: string;
      maxMoq: string;
      verified: boolean;
      sort: string;
      page: number;
    }>) => {
      const next = {
        q: overrides?.q ?? q,
        marketType: isRaw
          ? "RAW_MATERIAL_SUPPLY"
          : overrides?.marketType ?? marketType,
        categorySlug: overrides?.categorySlug ?? categorySlug,
        country: overrides?.country ?? country,
        city: overrides?.city ?? city,
        businessType: overrides?.businessType ?? businessType,
        currencyId: overrides?.currencyId ?? currencyId,
        minPrice: overrides?.minPrice ?? minPrice,
        maxPrice: overrides?.maxPrice ?? maxPrice,
        maxMoq: overrides?.maxMoq ?? maxMoq,
        verified: overrides?.verified ?? verified,
        sort: overrides?.sort ?? sort,
        page: overrides?.page ?? page,
      };

      const urlParams = new URLSearchParams();
      if (next.q.trim()) urlParams.set("q", next.q.trim());
      if (!isRaw && next.marketType !== "BUY_REQUIREMENT") {
        urlParams.set("type", next.marketType);
      }
      if (next.categorySlug) urlParams.set("category", next.categorySlug);
      if (next.country.trim()) urlParams.set("country", next.country.trim());
      if (next.city.trim()) urlParams.set("city", next.city.trim());
      if (next.businessType) urlParams.set("businessType", next.businessType);
      if (next.currencyId) urlParams.set("currencyId", next.currencyId);
      if (next.minPrice) urlParams.set("minPrice", next.minPrice);
      if (next.maxPrice) urlParams.set("maxPrice", next.maxPrice);
      if (next.maxMoq) urlParams.set("maxMoq", next.maxMoq);
      if (next.verified) urlParams.set("verified", "true");
      if (next.sort && next.sort !== "newest") urlParams.set("sort", next.sort);
      if (next.page > 1) urlParams.set("page", String(next.page));

      const qs = urlParams.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });

      const apiParams = new URLSearchParams();
      if (next.q.trim()) apiParams.set("q", next.q.trim());
      if (next.marketType && next.marketType !== "ALL") {
        apiParams.set("type", next.marketType);
      }
      if (next.categorySlug) apiParams.set("categorySlug", next.categorySlug);
      if (next.country.trim()) apiParams.set("country", next.country.trim());
      if (next.city.trim()) apiParams.set("city", next.city.trim());
      if (next.businessType) apiParams.set("businessType", next.businessType);
      if (next.currencyId) apiParams.set("currencyId", next.currencyId);
      if (next.minPrice) apiParams.set("minPrice", next.minPrice);
      if (next.maxPrice) apiParams.set("maxPrice", next.maxPrice);
      if (next.maxMoq) apiParams.set("maxMoq", next.maxMoq);
      if (next.verified) apiParams.set("verified", "true");
      apiParams.set("sort", next.sort);
      apiParams.set("page", String(next.page));
      apiParams.set("limit", "12");

      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/listings?${apiParams.toString()}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || "Failed to load listings");
        }
        setListings(data.listings || []);
        setPagination(
          data.pagination || { page: 1, limit: 12, total: 0, totalPages: 1 }
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not load listings"
        );
        setListings([]);
      } finally {
        setLoading(false);
      }
    },
    [
      q,
      marketType,
      categorySlug,
      country,
      city,
      businessType,
      currencyId,
      minPrice,
      maxPrice,
      maxMoq,
      verified,
      sort,
      page,
      isRaw,
      pathname,
      router,
    ]
  );

  useEffect(() => {
    void syncUrlAndFetch();
    // Initial fetch based on URL params
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSearchSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPage(1);
    void syncUrlAndFetch({ page: 1 });
  }

  function handleResetFilters() {
    const defaultType = isRaw ? "RAW_MATERIAL_SUPPLY" : "BUY_REQUIREMENT";
    setQ("");
    setMarketType(defaultType);
    setCategorySlug("");
    setCountry("");
    setCity("");
    setBusinessType("");
    setCurrencyId("");
    setMinPrice("");
    setMaxPrice("");
    setMaxMoq("");
    setVerified(false);
    setSort("newest");
    setPage(1);
    void syncUrlAndFetch({
      q: "",
      marketType: defaultType,
      categorySlug: "",
      country: "",
      city: "",
      businessType: "",
      currencyId: "",
      minPrice: "",
      maxPrice: "",
      maxMoq: "",
      verified: false,
      sort: "newest",
      page: 1,
    });
  }

  const activeFilterCount = [
    categorySlug,
    country,
    city,
    businessType,
    currencyId,
    minPrice,
    maxPrice,
    maxMoq,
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

      {!isRaw ? (
        <div>
          <label htmlFor="filter-type" className="app-label">
            Listing Type
          </label>
          <select
            id="filter-type"
            value={marketType}
            onChange={(e) => {
              const v = e.target.value;
              setMarketType(v);
              setPage(1);
              void syncUrlAndFetch({ marketType: v, page: 1 });
            }}
            className="app-input bg-white"
          >
            <option value="BUY_REQUIREMENT">Buyer Demands (Where to Sell)</option>
            <option value="PRODUCT_FOR_SALE">Products for Sale</option>
            <option value="ALL">All Listing Types</option>
          </select>
        </div>
      ) : null}

      <div>
        <label htmlFor="filter-category" className="app-label">
          Industry / Category
        </label>
        <select
          id="filter-category"
          value={categorySlug}
          onChange={(e) => {
            const v = e.target.value;
            setCategorySlug(v);
            setPage(1);
            void syncUrlAndFetch({ categorySlug: v, page: 1 });
          }}
          className="app-input bg-white"
        >
          <option value="">All industries</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-country" className="app-label">
          Country
        </label>
        {countries.length > 0 ? (
          <select
            id="filter-country"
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
            id="filter-country"
            type="text"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="Any country"
            className="app-input"
          />
        )}
      </div>

      <div>
        <label htmlFor="filter-city" className="app-label">
          City / Region
        </label>
        <input
          id="filter-city"
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="e.g. Rotterdam, Mumbai..."
          className="app-input"
        />
      </div>

      <div>
        <label htmlFor="filter-biz-type" className="app-label">
          Business Type
        </label>
        {businessTypes.length > 0 ? (
          <select
            id="filter-biz-type"
            value={businessType}
            onChange={(e) => {
              const v = e.target.value;
              setBusinessType(v);
              setPage(1);
              void syncUrlAndFetch({ businessType: v, page: 1 });
            }}
            className="app-input bg-white"
          >
            <option value="">All business types</option>
            {businessTypes.map((bt) => (
              <option key={bt} value={bt}>
                {bt}
              </option>
            ))}
          </select>
        ) : (
          <input
            id="filter-biz-type"
            type="text"
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            placeholder="e.g. Wholesaler, Mill..."
            className="app-input"
          />
        )}
      </div>

      <div>
        <label htmlFor="filter-currency" className="app-label">
          Currency
        </label>
        <select
          id="filter-currency"
          value={currencyId}
          onChange={(e) => {
            const v = e.target.value;
            setCurrencyId(v);
            setPage(1);
            void syncUrlAndFetch({ currencyId: v, page: 1 });
          }}
          className="app-input bg-white"
        >
          <option value="">All currencies</option>
          {currencies.map((cur) => (
            <option key={cur.id} value={cur.id}>
              {cur.code} ({cur.symbol}) — {cur.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor="filter-min-price" className="app-label">
            Min Price
          </label>
          <input
            id="filter-min-price"
            type="number"
            min="0"
            step="any"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="0"
            className="app-input"
          />
        </div>
        <div>
          <label htmlFor="filter-max-price" className="app-label">
            Max Price
          </label>
          <input
            id="filter-max-price"
            type="number"
            min="0"
            step="any"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Any"
            className="app-input"
          />
        </div>
      </div>

      <div>
        <label htmlFor="filter-max-moq" className="app-label">
          Maximum MOQ
        </label>
        <input
          id="filter-max-moq"
          type="number"
          min="1"
          step="1"
          value={maxMoq}
          onChange={(e) => setMaxMoq(e.target.value)}
          placeholder="e.g. 500"
          className="app-input"
        />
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
        variant={isRaw ? "buy" : "sell"}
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
      {/* Search + Sort Bar */}
      <div className="mb-6 flex flex-col gap-3 rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-xs lg:flex-row lg:items-center">
        <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={
                isRaw
                  ? "Search raw material, specification, or supplier company..."
                  : "Search product, buyer demand, or shop/company name..."
              }
              className="app-input pl-10"
            />
          </div>
          <Button type="submit" variant={isRaw ? "buy" : "sell"}>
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
            aria-label="Sort results"
            className="app-input w-auto min-w-[165px] bg-white"
          >
            <option value="newest">Sort: Newest</option>
            <option value="oldest">Sort: Oldest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="moq_asc">MOQ: Lowest First</option>
            <option value="title_asc">Title: A–Z</option>
          </select>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-[270px_1fr]">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-xl border border-[var(--color-border)] bg-white p-5 shadow-xs">
            {filterForm}
          </div>
        </aside>

        {/* Mobile Filter Drawer */}
        {mobileFiltersOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-900/40"
              onClick={() => setMobileFiltersOpen(false)}
            />
            <div className="relative z-10 ml-auto h-full w-full max-w-xs overflow-y-auto bg-white p-5 shadow-xl">
              <div className="mb-4 flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                <span className="text-base font-semibold text-[var(--color-ink)]">
                  Refine Results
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

        {/* Results Area */}
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--color-ink-muted)]">
            <p>
              {loading ? (
                "Loading live listings..."
              ) : (
                <>
                  Showing{" "}
                  <strong className="text-[var(--color-ink)]">
                    {listings.length}
                  </strong>{" "}
                  of{" "}
                  <strong className="text-[var(--color-ink)]">
                    {pagination.total}
                  </strong>{" "}
                  {pagination.total === 1 ? "result" : "results"}
                </>
              )}
            </p>
            <Link
              href={
                isRaw
                  ? "/post?type=RAW_MATERIAL_SUPPLY"
                  : "/post?type=BUY_REQUIREMENT"
              }
              className="inline-flex items-center gap-1 font-medium text-[var(--color-brand)] hover:underline"
            >
              <PlusCircle className="h-4 w-4" />
              {isRaw ? "List Raw Material" : "Post Buy Requirement"}
            </Link>
          </div>

          {error ? (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Unable to load listings</p>
                <p className="mt-0.5">{error}</p>
              </div>
            </div>
          ) : loading ? (
            <SkeletonCards />
          ) : listings.length > 0 ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {listings.map((item) => (
                  <ListingCard key={item.id} listing={item} />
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
              icon={
                isRaw ? (
                  <PackageSearch className="h-6 w-6" />
                ) : (
                  <Store className="h-6 w-6" />
                )
              }
              title={
                q || activeFilterCount > 0
                  ? "No matching listings found"
                  : isRaw
                  ? "No raw material suppliers posted yet"
                  : "No market listings posted yet"
              }
              description={
                q || activeFilterCount > 0
                  ? "Try clearing some filters or searching with broader keywords."
                  : isRaw
                  ? "All listings load live from the database. Suppliers can register their company and post raw materials with pricing and MOQ."
                  : "All listings load live from the database. Buyers can post what they need, or sellers can showcase finished products."
              }
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  {q || activeFilterCount > 0 ? (
                    <Button variant="outline" onClick={handleResetFilters}>
                      Clear Filters
                    </Button>
                  ) : null}
                  <Link
                    href={
                      isRaw
                        ? "/post?type=RAW_MATERIAL_SUPPLY"
                        : "/post?type=BUY_REQUIREMENT"
                    }
                  >
                    <Button variant={isRaw ? "buy" : "sell"}>
                      <PlusCircle className="h-4 w-4" />
                      {isRaw ? "Post Raw Material" : "Post Requirement"}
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

