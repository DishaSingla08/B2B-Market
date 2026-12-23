"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Bookmark,
  Building2,
  ExternalLink,
  Mail,
  Package,
  Pencil,
  PlusCircle,
  Send,
  Trash2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPriceRange, getListingTypeMeta } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  BusinessForm,
  type EditableBusiness,
} from "@/components/features/business-form";
import {
  ListingForm,
  type EditableListing,
  type SimpleCategory,
  type SimpleCurrency,
} from "@/components/features/listing-form";
import type { InquiryStatus, ListingStatus, ListingType } from "@/types";

export interface DashboardBusiness extends EditableBusiness {
  isVerified: boolean;
  isFeatured: boolean;
  status: string;
  listingCount: number;
  reviewCount: number;
}

export interface DashboardListing extends EditableListing {
  businessName: string;
  businessSlug: string;
  categoryName: string;
  currencyCode: string;
  currencySymbol: string;
}

export interface DashboardInquiry {
  id: string;
  subject: string;
  message: string;
  quantity: number | null;
  targetUnit: string | null;
  contactEmail: string;
  contactPhone: string | null;
  status: InquiryStatus;
  replyMessage: string | null;
  repliedAt: string | null;
  createdAt: string;
  senderName: string;
  senderEmail: string;
  recipientBusinessId: string;
  recipientBusinessName: string;
  recipientBusinessSlug: string;
  listingTitle: string | null;
  direction: "received" | "sent";
}

export interface DashboardBookmark {
  id: string;
  createdAt: string;
  business: {
    id: string;
    name: string;
    slug: string;
    city: string;
    country: string;
    isVerified: boolean;
  } | null;
  listing: {
    id: string;
    title: string;
    type: ListingType;
    businessName: string;
  } | null;
}

interface DashboardClientProps {
  user: { id: string; name: string; email: string; role: string };
  businesses: DashboardBusiness[];
  listings: DashboardListing[];
  inquiries: DashboardInquiry[];
  bookmarks: DashboardBookmark[];
  categories: SimpleCategory[];
  currencies: SimpleCurrency[];
}

type DashTab = "businesses" | "listings" | "inquiries" | "bookmarks";

export function DashboardClient({
  user,
  businesses,
  listings,
  inquiries,
  bookmarks,
  categories,
  currencies,
}: DashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<DashTab>("businesses");
  const [inquiryBox, setInquiryBox] = useState<"received" | "sent">("received");
  const [editingBusiness, setEditingBusiness] =
    useState<DashboardBusiness | null>(null);
  const [editingListing, setEditingListing] =
    useState<DashboardListing | null>(null);

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const receivedInquiries = inquiries.filter((i) => i.direction === "received");
  const sentInquiries = inquiries.filter((i) => i.direction === "sent");
  const activeInquiries =
    inquiryBox === "received" ? receivedInquiries : sentInquiries;

  async function handleDeleteBusiness(id: string, name: string) {
    if (
      !window.confirm(
        `Delete "${name}" and all of its listings and inquiries? This cannot be undone.`
      )
    ) {
      return;
    }
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/businesses/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d?.error || "Failed to delete business");
      }
      setFeedback({ type: "ok", text: `Deleted "${name}".` });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Delete failed",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteListing(id: string, title: string) {
    if (!window.confirm(`Delete listing "${title}"?`)) return;
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/listings/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d?.error || "Failed to delete listing");
      }
      setFeedback({ type: "ok", text: `Deleted "${title}".` });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Delete failed",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleListingStatus(id: string, status: ListingStatus) {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/listings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d?.error || "Failed to update status");
      }
      setFeedback({ type: "ok", text: `Listing status updated to ${status}.` });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Update failed",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleReply(inquiryId: string) {
    const replyMessage = (replyDrafts[inquiryId] || "").trim();
    if (!replyMessage) return;
    setBusyId(inquiryId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/inquiries/${inquiryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ replyMessage, status: "REPLIED" }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Failed to send reply");
      }
      setReplyDrafts((prev) => ({ ...prev, [inquiryId]: "" }));
      setFeedback({ type: "ok", text: "Reply sent and saved." });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Could not send reply",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleInquiryStatus(inquiryId: string, status: InquiryStatus) {
    setBusyId(inquiryId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/inquiries/${inquiryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d?.error || "Failed to update inquiry");
      }
      setFeedback({ type: "ok", text: `Inquiry marked as ${status}.` });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Could not update inquiry",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleRemoveBookmark(bookmarkId: string) {
    setBusyId(bookmarkId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/bookmarks/${bookmarkId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d?.error || "Failed to remove bookmark");
      }
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Could not remove bookmark",
      });
    } finally {
      setBusyId(null);
    }
  }

  const stats = [
    { label: "My Businesses", value: businesses.length, tab: "businesses" as DashTab },
    { label: "My Listings", value: listings.length, tab: "listings" as DashTab },
    { label: "Inquiries", value: inquiries.length, tab: "inquiries" as DashTab },
    { label: "Saved Bookmarks", value: bookmarks.length, tab: "bookmarks" as DashTab },
  ];

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {stats.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => {
              setTab(s.tab);
              setEditingBusiness(null);
              setEditingListing(null);
            }}
            className={cn(
              "rounded-xl border bg-white p-4 text-left transition-all cursor-pointer",
              tab === s.tab
                ? "border-[var(--color-brand)] ring-2 ring-blue-100"
                : "border-[var(--color-border)] hover:border-blue-300"
            )}
          >
            <p className="text-2xl font-bold text-[var(--color-ink)]">
              {s.value}
            </p>
            <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
              {s.label}
            </p>
          </button>
        ))}
      </div>

      {/* Feedback Banner */}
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

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--color-border)] pb-3">
        {[
          { id: "businesses" as DashTab, label: "My Businesses", icon: Building2 },
          { id: "listings" as DashTab, label: "My Listings", icon: Package },
          { id: "inquiries" as DashTab, label: "Inquiries Inbox", icon: Mail },
          { id: "bookmarks" as DashTab, label: "Saved", icon: Bookmark },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setEditingBusiness(null);
                setEditingListing(null);
              }}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer",
                active
                  ? "bg-[var(--color-ink)] text-white"
                  : "text-[var(--color-ink-muted)] hover:bg-slate-100 hover:text-[var(--color-ink)]"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === "businesses" ? (
        editingBusiness ? (
          <BusinessForm
            initial={editingBusiness}
            onSuccess={() => {
              setEditingBusiness(null);
              setFeedback({
                type: "ok",
                text: "Business profile updated.",
              });
              router.refresh();
            }}
            onCancel={() => setEditingBusiness(null)}
          />
        ) : businesses.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {businesses.map((biz) => (
              <Card key={biz.id} className="p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-[var(--color-ink)]">
                        {biz.name}
                      </h3>
                      {biz.isVerified ? (
                        <Badge variant="verified">
                          <BadgeCheck className="h-3 w-3" />
                          Verified
                        </Badge>
                      ) : null}
                      {biz.status !== "ACTIVE" ? (
                        <Badge variant="danger">{biz.status}</Badge>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                      {biz.city}, {biz.country} · {biz.listingCount} listings ·{" "}
                      {biz.reviewCount} reviews
                    </p>
                  </div>
                </div>

                <p className="line-clamp-2 text-sm text-[var(--color-ink-muted)]">
                  {biz.tagline || biz.description}
                </p>

                <div className="mt-auto flex flex-wrap gap-2 pt-2 border-t border-[var(--color-border)]">
                  <Link href={`/businesses/${biz.slug}`}>
                    <Button variant="outline" size="sm">
                      <ExternalLink className="h-3.5 w-3.5" />
                      View Profile
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingBusiness(biz)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={busyId === biz.id}
                    onClick={() => handleDeleteBusiness(biz.id, biz.name)}
                    className="text-[var(--color-danger)] hover:bg-red-50 hover:text-[var(--color-danger)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Building2 className="h-6 w-6" />}
            title="No businesses added yet"
            description="Create your shop or company profile to showcase full contact details, sell products, or supply raw materials."
            action={
              <Link href="/post">
                <Button variant="primary">
                  <PlusCircle className="h-4 w-4" />
                  Register Your Business
                </Button>
              </Link>
            }
          />
        )
      ) : null}

      {tab === "listings" ? (
        editingListing ? (
          <ListingForm
            businesses={businesses.map((b) => ({ id: b.id, name: b.name }))}
            categories={categories}
            currencies={currencies}
            initial={editingListing}
            isAdmin={user.role === "ADMIN"}
            onSuccess={() => {
              setEditingListing(null);
              setFeedback({ type: "ok", text: "Listing updated." });
              router.refresh();
            }}
            onCancel={() => setEditingListing(null)}
          />
        ) : listings.length > 0 ? (
          <div className="space-y-3">
            {listings.map((item) => {
              const meta = getListingTypeMeta(item.type);
              return (
                <Card
                  key={item.id}
                  className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={meta.variant}>{meta.shortLabel}</Badge>
                      <Badge
                        variant={
                          item.status === "ACTIVE"
                            ? "buy"
                            : item.status === "PAUSED"
                            ? "neutral"
                            : "danger"
                        }
                      >
                        {item.status}
                      </Badge>
                      <span className="text-xs text-[var(--color-ink-muted)]">
                        {item.categoryName}
                      </span>
                    </div>
                    <Link
                      href={`/listings/${item.id}`}
                      className="mt-1.5 block text-base font-semibold text-[var(--color-ink)] hover:text-[var(--color-brand)]"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                      {item.businessName} ·{" "}
                      {formatPriceRange(
                        item.minPrice,
                        item.maxPrice,
                        item.currencySymbol,
                        item.currencyCode,
                        item.unit
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      value={item.status}
                      disabled={busyId === item.id}
                      onChange={(e) =>
                        handleListingStatus(
                          item.id,
                          e.target.value as ListingStatus
                        )
                      }
                      aria-label="Listing status"
                      className="app-input h-9 w-auto py-1 text-xs bg-white"
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="PAUSED">Paused</option>
                      <option value="CLOSED">Closed</option>
                    </select>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingListing(item)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busyId === item.id}
                      onClick={() => handleDeleteListing(item.id, item.title)}
                      className="text-[var(--color-danger)] hover:bg-red-50 hover:text-[var(--color-danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={<Package className="h-6 w-6" />}
            title="No listings posted yet"
            description="Add finished products, raw materials you supply, or buy requirements to connect with global trade partners."
            action={
              <Link href="/post?type=RAW_MATERIAL_SUPPLY">
                <Button variant="primary">
                  <PlusCircle className="h-4 w-4" />
                  Post Your First Listing
                </Button>
              </Link>
            }
          />
        )
      ) : null}

      {tab === "inquiries" ? (
        <div className="space-y-4">
          <div className="inline-flex rounded-lg border border-[var(--color-border)] bg-white p-1">
            <button
              type="button"
              onClick={() => setInquiryBox("received")}
              className={cn(
                "rounded-md px-3.5 py-1.5 text-sm font-medium cursor-pointer",
                inquiryBox === "received"
                  ? "bg-blue-50 text-[var(--color-brand)]"
                  : "text-[var(--color-ink-muted)]"
              )}
            >
              Received ({receivedInquiries.length})
            </button>
            <button
              type="button"
              onClick={() => setInquiryBox("sent")}
              className={cn(
                "rounded-md px-3.5 py-1.5 text-sm font-medium cursor-pointer",
                inquiryBox === "sent"
                  ? "bg-blue-50 text-[var(--color-brand)]"
                  : "text-[var(--color-ink-muted)]"
              )}
            >
              Sent ({sentInquiries.length})
            </button>
          </div>

          {activeInquiries.length > 0 ? (
            <div className="space-y-4">
              {activeInquiries.map((inq) => (
                <Card key={inq.id} className="p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-[var(--color-ink)]">
                          {inq.subject}
                        </h3>
                        <Badge
                          variant={
                            inq.status === "REPLIED"
                              ? "buy"
                              : inq.status === "NEW"
                              ? "brand"
                              : "neutral"
                          }
                        >
                          {inq.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                        {inq.direction === "received" ? (
                          <>
                            From <strong>{inq.senderName}</strong> (
                            {inq.contactEmail}
                            {inq.contactPhone ? ` · ${inq.contactPhone}` : ""})
                            → {inq.recipientBusinessName}
                          </>
                        ) : (
                          <>
                            To{" "}
                            <Link
                              href={`/businesses/${inq.recipientBusinessSlug}`}
                              className="font-medium text-[var(--color-brand)] hover:underline"
                            >
                              {inq.recipientBusinessName}
                            </Link>
                          </>
                        )}
                        {inq.listingTitle ? ` · Re: ${inq.listingTitle}` : ""}
                        {inq.quantity
                          ? ` · Qty: ${inq.quantity}${
                              inq.targetUnit ? ` ${inq.targetUnit}` : ""
                            }`
                          : ""}
                      </p>
                    </div>
                    <span className="text-xs text-[var(--color-ink-muted)]">
                      {new Date(inq.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <p className="rounded-lg bg-slate-50 p-3 text-sm text-[var(--color-ink)] whitespace-pre-line">
                    {inq.message}
                  </p>

                  {inq.replyMessage ? (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
                      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                        Reply
                      </p>
                      <p className="mt-1 whitespace-pre-line">
                        {inq.replyMessage}
                      </p>
                    </div>
                  ) : null}

                  {inq.direction === "received" && inq.status !== "CLOSED" ? (
                    <div className="space-y-2 pt-2 border-t border-[var(--color-border)]">
                      <textarea
                        rows={2}
                        value={replyDrafts[inq.id] || ""}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [inq.id]: e.target.value,
                          }))
                        }
                        placeholder="Write your reply, quote, or lead time..."
                        className="app-input resize-y"
                      />
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="buy"
                          disabled={
                            busyId === inq.id ||
                            !(replyDrafts[inq.id] || "").trim()
                          }
                          onClick={() => handleReply(inq.id)}
                        >
                          <Send className="h-3.5 w-3.5" />
                          Send Reply
                        </Button>
                        {inq.status === "NEW" ? (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busyId === inq.id}
                            onClick={() => handleInquiryStatus(inq.id, "READ")}
                          >
                            Mark Read
                          </Button>
                        ) : null}
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busyId === inq.id}
                          onClick={() => handleInquiryStatus(inq.id, "CLOSED")}
                        >
                          Close
                        </Button>
                      </div>
                    </div>
                  ) : inq.direction === "sent" && inq.status !== "CLOSED" ? (
                    <div>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busyId === inq.id}
                        onClick={() => handleInquiryStatus(inq.id, "CLOSED")}
                      >
                        Close Inquiry
                      </Button>
                    </div>
                  ) : null}
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Mail className="h-6 w-6" />}
              title={
                inquiryBox === "received"
                  ? "No received inquiries yet"
                  : "No sent inquiries yet"
              }
              description={
                inquiryBox === "received"
                  ? "When buyers or suppliers message your business, their quote requests appear right here."
                  : "Send an inquiry from any shop, product, or raw material page to track replies here."
              }
            />
          )}
        </div>
      ) : null}

      {tab === "bookmarks" ? (
        bookmarks.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {bookmarks.map((bm) => (
              <Card
                key={bm.id}
                className="flex items-center justify-between gap-3 p-4"
              >
                {bm.business ? (
                  <div className="min-w-0">
                    <Badge variant="brand" className="mb-1">
                      Saved Business
                    </Badge>
                    <Link
                      href={`/businesses/${bm.business.slug}`}
                      className="block truncate text-sm font-semibold text-[var(--color-ink)] hover:text-[var(--color-brand)]"
                    >
                      {bm.business.name}
                    </Link>
                    <p className="text-xs text-[var(--color-ink-muted)]">
                      {bm.business.city}, {bm.business.country}
                    </p>
                  </div>
                ) : bm.listing ? (
                  <div className="min-w-0">
                    <Badge
                      variant={getListingTypeMeta(bm.listing.type).variant}
                      className="mb-1"
                    >
                      {getListingTypeMeta(bm.listing.type).shortLabel}
                    </Badge>
                    <Link
                      href={`/listings/${bm.listing.id}`}
                      className="block truncate text-sm font-semibold text-[var(--color-ink)] hover:text-[var(--color-brand)]"
                    >
                      {bm.listing.title}
                    </Link>
                    <p className="text-xs text-[var(--color-ink-muted)]">
                      {bm.listing.businessName}
                    </p>
                  </div>
                ) : null}

                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busyId === bm.id}
                  onClick={() => handleRemoveBookmark(bm.id)}
                  className="text-[var(--color-danger)] hover:bg-red-50 hover:text-[var(--color-danger)] shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Bookmark className="h-6 w-6" />}
            title="No saved bookmarks yet"
            description="Bookmark interesting shops, suppliers, or market demands to quickly revisit them here."
          />
        )
      ) : null}
    </div>
  );
}

