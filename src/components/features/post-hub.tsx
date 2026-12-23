"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Package, PackageSearch, Store } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  BusinessForm,
  type EditableBusiness,
} from "@/components/features/business-form";
import {
  ListingForm,
  type SimpleBusiness,
  type SimpleCategory,
  type SimpleCurrency,
} from "@/components/features/listing-form";
import type { ListingType } from "@/types";

type PostTab = "business" | ListingType;

interface PostHubProps {
  initialTab: PostTab;
  defaultEmail: string;
  isAdmin: boolean;
  initialBusinesses: SimpleBusiness[];
  categories: SimpleCategory[];
  currencies: SimpleCurrency[];
}

const tabs: Array<{ id: PostTab; label: string; icon: typeof Building2 }> = [
  { id: "business", label: "Register Business", icon: Building2 },
  { id: "RAW_MATERIAL_SUPPLY", label: "Raw Material", icon: PackageSearch },
  { id: "PRODUCT_FOR_SALE", label: "Product for Sale", icon: Package },
  { id: "BUY_REQUIREMENT", label: "Buy Requirement", icon: Store },
];

export function PostHub({
  initialTab,
  defaultEmail,
  isAdmin,
  initialBusinesses,
  categories,
  currencies,
}: PostHubProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<PostTab>(initialTab);
  const [businesses, setBusinesses] = useState<SimpleBusiness[]>(initialBusinesses);

  function handleBusinessCreated(biz: EditableBusiness) {
    setBusinesses((prev) => [{ id: biz.id, name: biz.name }, ...prev]);
    router.refresh();
    router.push(`/businesses/${biz.slug}`);
  }

  function handleListingCreated(listingId: string) {
    router.refresh();
    router.push(`/listings/${listingId}`);
  }

  return (
    <div className="space-y-6">
      <div
        className="flex flex-wrap gap-2 rounded-xl border border-[var(--color-border)] bg-white p-1.5 shadow-xs"
        role="tablist"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex flex-1 min-w-[140px] items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer",
                active
                  ? tab.id === "RAW_MATERIAL_SUPPLY"
                    ? "bg-[var(--color-buy)] text-white"
                    : tab.id === "BUY_REQUIREMENT"
                    ? "bg-[var(--color-sell)] text-white"
                    : "bg-[var(--color-brand)] text-white"
                  : "text-[var(--color-ink-muted)] hover:bg-slate-100 hover:text-[var(--color-ink)]"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "business" ? (
        <BusinessForm
          defaultEmail={defaultEmail}
          onSuccess={handleBusinessCreated}
        />
      ) : (
        <ListingForm
          key={activeTab}
          businesses={businesses}
          categories={categories}
          currencies={currencies}
          defaultType={activeTab}
          isAdmin={isAdmin}
          onSuccess={handleListingCreated}
        />
      )}
    </div>
  );
}

