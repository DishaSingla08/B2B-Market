"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Send, CheckCircle2, AlertCircle, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface ListingOption {
  id: string;
  title: string;
  unit: string;
}

interface InquiryFormProps {
  recipientBusinessId: string;
  recipientBusinessName: string;
  defaultListingId?: string;
  defaultSubject?: string;
  defaultUnit?: string;
  listingOptions?: ListingOption[];
  currentUser: {
    id: string;
    name: string;
    email: string;
  } | null;
}

export function InquiryForm({
  recipientBusinessId,
  recipientBusinessName,
  defaultListingId,
  defaultSubject,
  defaultUnit,
  listingOptions = [],
  currentUser,
}: InquiryFormProps) {
  const pathname = usePathname();
  const [listingId, setListingId] = useState(defaultListingId || "");
  const [subject, setSubject] = useState(defaultSubject || "");
  const [message, setMessage] = useState("");
  const [quantity, setQuantity] = useState("");
  const [targetUnit, setTargetUnit] = useState(defaultUnit || "");
  const [contactEmail, setContactEmail] = useState(currentUser?.email || "");
  const [contactPhone, setContactPhone] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  if (!currentUser) {
    return (
      <Card className="p-6">
        <h3 className="text-base font-semibold text-[var(--color-ink)]">
          Send Inquiry / Request Quote
        </h3>
        <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">
          Sign in to message <strong>{recipientBusinessName}</strong> directly
          and track their reply inside your dashboard.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href={`/login?next=${encodeURIComponent(pathname)}`}>
            <Button variant="primary" size="sm">
              <LogIn className="h-4 w-4" />
              Log in to Send Inquiry
            </Button>
          </Link>
          <Link href={`/register?next=${encodeURIComponent(pathname)}`}>
            <Button variant="outline" size="sm">
              Create Account
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSent(false);

    try {
      const payload = {
        recipientBusinessId,
        listingId: listingId || null,
        subject,
        message,
        quantity: quantity ? Number(quantity) : null,
        targetUnit: targetUnit || null,
        contactEmail,
        contactPhone: contactPhone || null,
      };

      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        const detailMsg = Array.isArray(data?.details)
          ? data.details.map((d: { message: string }) => d.message).join(". ")
          : null;
        throw new Error(detailMsg || data?.error || "Failed to send inquiry");
      }

      setSent(true);
      setMessage("");
      setQuantity("");
      if (!defaultSubject) setSubject("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send inquiry");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="p-6" id="inquiry">
      <h3 className="text-lg font-semibold text-[var(--color-ink)]">
        Send Inquiry / Request Quote
      </h3>
      <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
        Message <strong>{recipientBusinessName}</strong> directly with your
        requirements and target quantity.
      </p>

      {sent ? (
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Inquiry sent successfully!</p>
            <p className="mt-0.5">
              You can track replies anytime in your{" "}
              <Link href="/dashboard" className="underline font-medium">
                Dashboard
              </Link>
              .
            </p>
          </div>
        </div>
      ) : null}

      {error ? (
        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {!defaultListingId && listingOptions.length > 0 ? (
          <div>
            <label htmlFor="inq-listing" className="app-label">
              Related Product / Raw Material (optional)
            </label>
            <select
              id="inq-listing"
              value={listingId}
              onChange={(e) => {
                const val = e.target.value;
                setListingId(val);
                const chosen = listingOptions.find((l) => l.id === val);
                if (chosen) {
                  setTargetUnit(chosen.unit);
                  if (!subject) setSubject(`Inquiry about ${chosen.title}`);
                }
              }}
              className="app-input bg-white"
            >
              <option value="">General business inquiry</option>
              {listingOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div>
          <label htmlFor="inq-subject" className="app-label">
            Subject *
          </label>
          <input
            id="inq-subject"
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Bulk pricing request for export order"
            className="app-input"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="inq-qty" className="app-label">
              Quantity (optional)
            </label>
            <input
              id="inq-qty"
              type="number"
              min="1"
              step="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g. 500"
              className="app-input"
            />
          </div>
          <div>
            <label htmlFor="inq-unit" className="app-label">
              Unit (optional)
            </label>
            <input
              id="inq-unit"
              type="text"
              value={targetUnit}
              onChange={(e) => setTargetUnit(e.target.value)}
              placeholder="e.g. kg, tons, pieces"
              className="app-input"
            />
          </div>
        </div>

        <div>
          <label htmlFor="inq-message" className="app-label">
            Message *
          </label>
          <textarea
            id="inq-message"
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share specs, delivery destination, preferred timeline, and questions..."
            className="app-input resize-y"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="inq-email" className="app-label">
              Your Reply Email *
            </label>
            <input
              id="inq-email"
              type="email"
              required
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              className="app-input"
            />
          </div>
          <div>
            <label htmlFor="inq-phone" className="app-label">
              Your Phone (optional)
            </label>
            <input
              id="inq-phone"
              type="text"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="+1 ..."
              className="app-input"
            />
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          disabled={submitting}
        >
          <Send className="h-4 w-4" />
          {submitting ? "Sending..." : "Send Inquiry"}
        </Button>
      </form>
    </Card>
  );
}

