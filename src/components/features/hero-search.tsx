"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, Store, PackageSearch, Building2, MapPin } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

type SearchMode = "sell" | "buy" | "directory";

interface HeroSearchProps {
  countries: string[];
}

const modes: Array<{
  id: SearchMode;
  label: string;
  placeholder: string;
  buttonLabel: string;
  target: string;
  icon: typeof Store;
  activeClass: string;
}> = [
  {
    id: "sell",
    label: "Where to Sell",
    placeholder: "Search buyers, products, or market demand...",
    buttonLabel: "Find Markets",
    target: "/markets",
    icon: Store,
    activeClass: "bg-[var(--color-sell)] text-white shadow-xs",
  },
  {
    id: "buy",
    label: "Buy Raw Materials",
    placeholder: "Search raw materials, mills, or suppliers...",
    buttonLabel: "Find Suppliers",
    target: "/raw-materials",
    icon: PackageSearch,
    activeClass: "bg-[var(--color-buy)] text-white shadow-xs",
  },
  {
    id: "directory",
    label: "Shops & Companies",
    placeholder: "Search company name, shop, or city...",
    buttonLabel: "Search Directory",
    target: "/directory",
    icon: Building2,
    activeClass: "bg-[var(--color-brand)] text-white shadow-xs",
  },
];

export function HeroSearch({ countries }: HeroSearchProps) {
  const router = useRouter();
  const [mode, setMode] = useState<SearchMode>("sell");
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("");

  const activeMode = modes.find((m) => m.id === mode) ?? modes[0];

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (country.trim()) params.set("country", country.trim());
    const qs = params.toString();
    router.push(qs ? `${activeMode.target}?${qs}` : activeMode.target);
  }

  return (
    <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-[var(--color-border)] bg-white p-3 shadow-lg shadow-slate-900/5">
      <div
        className="mb-3 flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1"
        role="tablist"
        aria-label="Search type"
      >
        {modes.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === mode;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setMode(item.id)}
              className={cn(
                "flex flex-1 min-w-[125px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer",
                isActive
                  ? item.activeClass
                  : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2.5 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={activeMode.placeholder}
            className="app-input pl-10 h-11"
            aria-label={activeMode.placeholder}
          />
        </div>

        <div className="relative sm:w-48">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          {countries.length > 0 ? (
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="app-input pl-10 h-11 bg-white"
              aria-label="Filter by country"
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
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Country (any)"
              className="app-input pl-10 h-11"
              aria-label="Country"
            />
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          variant={
            mode === "buy" ? "buy" : mode === "sell" ? "sell" : "primary"
          }
          className="h-11 px-6 rounded-lg shrink-0"
        >
          {activeMode.buttonLabel}
        </Button>
      </form>
    </div>
  );
}

