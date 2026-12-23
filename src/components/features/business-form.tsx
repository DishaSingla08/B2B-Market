"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export interface EditableBusiness {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string;
  logoUrl: string | null;
  coverUrl: string | null;
  businessTypes: string[];
  yearEstablished: number | null;
  companySize: string | null;
  contactPerson: string | null;
  contactRole: string | null;
  phone: string;
  email: string;
  website: string | null;
  whatsapp: string | null;
  addressLine: string | null;
  city: string;
  stateRegion: string | null;
  postalCode: string | null;
  country: string;
  timezone: string | null;
  businessHours: string | null;
  taxId: string | null;
  certifications: string | null;
  paymentTerms: string | null;
  shippingTerms: string | null;
}

interface BusinessFormProps {
  initial?: EditableBusiness;
  defaultEmail?: string;
  onSuccess?: (business: EditableBusiness) => void;
  onCancel?: () => void;
}

export function BusinessForm({
  initial,
  defaultEmail,
  onSuccess,
  onCancel,
}: BusinessFormProps) {
  const isEdit = Boolean(initial);

  const [name, setName] = useState(initial?.name ?? "");
  const [tagline, setTagline] = useState(initial?.tagline ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [businessTypesText, setBusinessTypesText] = useState(
    initial?.businessTypes?.join(", ") ?? ""
  );
  const [yearEstablished, setYearEstablished] = useState(
    initial?.yearEstablished ? String(initial.yearEstablished) : ""
  );
  const [companySize, setCompanySize] = useState(initial?.companySize ?? "");
  const [logoUrl, setLogoUrl] = useState(initial?.logoUrl ?? "");
  const [coverUrl, setCoverUrl] = useState(initial?.coverUrl ?? "");

  const [contactPerson, setContactPerson] = useState(
    initial?.contactPerson ?? ""
  );
  const [contactRole, setContactRole] = useState(initial?.contactRole ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [email, setEmail] = useState(initial?.email ?? defaultEmail ?? "");
  const [website, setWebsite] = useState(initial?.website ?? "");
  const [whatsapp, setWhatsapp] = useState(initial?.whatsapp ?? "");
  const [addressLine, setAddressLine] = useState(initial?.addressLine ?? "");
  const [city, setCity] = useState(initial?.city ?? "");
  const [stateRegion, setStateRegion] = useState(initial?.stateRegion ?? "");
  const [postalCode, setPostalCode] = useState(initial?.postalCode ?? "");
  const [country, setCountry] = useState(initial?.country ?? "");
  const [timezone, setTimezone] = useState(initial?.timezone ?? "");
  const [businessHours, setBusinessHours] = useState(
    initial?.businessHours ?? ""
  );

  const [taxId, setTaxId] = useState(initial?.taxId ?? "");
  const [certifications, setCertifications] = useState(
    initial?.certifications ?? ""
  );
  const [paymentTerms, setPaymentTerms] = useState(initial?.paymentTerms ?? "");
  const [shippingTerms, setShippingTerms] = useState(
    initial?.shippingTerms ?? ""
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    const parsedTypes = businessTypesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name,
      tagline: tagline || null,
      description,
      businessTypes: parsedTypes,
      yearEstablished: yearEstablished ? Number(yearEstablished) : null,
      companySize: companySize || null,
      logoUrl: logoUrl || null,
      coverUrl: coverUrl || null,
      contactPerson: contactPerson || null,
      contactRole: contactRole || null,
      phone,
      email,
      website: website || null,
      whatsapp: whatsapp || null,
      addressLine: addressLine || null,
      city,
      stateRegion: stateRegion || null,
      postalCode: postalCode || null,
      country,
      timezone: timezone || null,
      businessHours: businessHours || null,
      taxId: taxId || null,
      certifications: certifications || null,
      paymentTerms: paymentTerms || null,
      shippingTerms: shippingTerms || null,
    };

    try {
      const url = isEdit
        ? `/api/businesses/${initial!.id}`
        : "/api/businesses";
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
        throw new Error(detailMsg || data?.error || "Failed to save business");
      }

      setSuccessMsg(
        isEdit
          ? "Business profile updated successfully."
          : "Business profile published successfully!"
      );
      onSuccess?.(data.business);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save business");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="p-6">
      <div className="mb-5 flex items-center gap-2.5">
        <Building2 className="h-5 w-5 text-[var(--color-brand)]" />
        <h2 className="text-lg font-semibold text-[var(--color-ink)]">
          {isEdit ? "Edit Shop / Company Profile" : "Register Shop or Company"}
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

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--color-ink-muted)] border-b border-[var(--color-border)] pb-2">
            Basic Information
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="biz-name" className="app-label">
                Shop / Company Name *
              </label>
              <input
                id="biz-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Exact registered shop or company name"
                className="app-input"
              />
            </div>
            <div>
              <label htmlFor="biz-tagline" className="app-label">
                Short Tagline
              </label>
              <input
                id="biz-tagline"
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="One-line summary of what you sell or buy"
                className="app-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="biz-desc" className="app-label">
              Full Business Description *
            </label>
            <textarea
              id="biz-desc"
              required
              minLength={10}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your company, capabilities, markets served, and products or raw materials..."
              className="app-input resize-y"
            />
          </div>

          <div>
            <label htmlFor="biz-types" className="app-label">
              Business Types (comma-separated)
            </label>
            <input
              id="biz-types"
              type="text"
              value={businessTypesText}
              onChange={(e) => setBusinessTypesText(e.target.value)}
              placeholder="e.g. Manufacturer, Wholesaler, Exporter, Raw Material Supplier"
              className="app-input"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="biz-year" className="app-label">
                Year Established
              </label>
              <input
                id="biz-year"
                type="number"
                min="1800"
                max={new Date().getFullYear()}
                value={yearEstablished}
                onChange={(e) => setYearEstablished(e.target.value)}
                placeholder="e.g. 2015"
                className="app-input"
              />
            </div>
            <div>
              <label htmlFor="biz-size" className="app-label">
                Company Size
              </label>
              <input
                id="biz-size"
                type="text"
                value={companySize}
                onChange={(e) => setCompanySize(e.target.value)}
                placeholder="e.g. 10–50 employees"
                className="app-input"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="biz-logo" className="app-label">
                Logo Image URL (optional)
              </label>
              <input
                id="biz-logo"
                type="url"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://..."
                className="app-input"
              />
            </div>
            <div>
              <label htmlFor="biz-cover" className="app-label">
                Cover Banner URL (optional)
              </label>
              <input
                id="biz-cover"
                type="url"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="https://..."
                className="app-input"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--color-ink-muted)] border-b border-[var(--color-border)] pb-2">
            Contact &amp; Global Address
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="biz-contact-person" className="app-label">
                Contact Person
              </label>
              <input
                id="biz-contact-person"
                type="text"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="Owner / Sales Manager name"
                className="app-input"
              />
            </div>
            <div>
              <label htmlFor="biz-contact-role" className="app-label">
                Role / Title
              </label>
              <input
                id="biz-contact-role"
                type="text"
                value={contactRole}
                onChange={(e) => setContactRole(e.target.value)}
                placeholder="e.g. Export Director"
                className="app-input"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="biz-phone" className="app-label">
                Phone (with country code) *
              </label>
              <input
                id="biz-phone"
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555 010 2000"
                className="app-input"
              />
            </div>
            <div>
              <label htmlFor="biz-email" className="app-label">
                Business Email *
              </label>
              <input
                id="biz-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sales@company.com"
                className="app-input"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="biz-website" className="app-label">
                Website URL (optional)
              </label>
              <input
                id="biz-website"
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://company.com"
                className="app-input"
              />
            </div>
            <div>
              <label htmlFor="biz-whatsapp" className="app-label">
                WhatsApp Number (optional)
              </label>
              <input
                id="biz-whatsapp"
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+15550102000"
                className="app-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="biz-address" className="app-label">
              Street Address / Industrial Area
            </label>
            <input
              id="biz-address"
              type="text"
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
              placeholder="Building, street, shop number, park..."
              className="app-input"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="biz-city" className="app-label">
                City *
              </label>
              <input
                id="biz-city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="app-input"
              />
            </div>
            <div>
              <label htmlFor="biz-state" className="app-label">
                State / Province
              </label>
              <input
                id="biz-state"
                type="text"
                value={stateRegion}
                onChange={(e) => setStateRegion(e.target.value)}
                className="app-input"
              />
            </div>
            <div>
              <label htmlFor="biz-postal" className="app-label">
                Postal Code
              </label>
              <input
                id="biz-postal"
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="app-input"
              />
            </div>
            <div>
              <label htmlFor="biz-country" className="app-label">
                Country *
              </label>
              <input
                id="biz-country"
                type="text"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="app-input"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="biz-hours" className="app-label">
                Business Hours
              </label>
              <input
                id="biz-hours"
                type="text"
                value={businessHours}
                onChange={(e) => setBusinessHours(e.target.value)}
                placeholder="e.g. Mon–Fri 09:00–18:00"
                className="app-input"
              />
            </div>
            <div>
              <label htmlFor="biz-tz" className="app-label">
                Timezone
              </label>
              <input
                id="biz-tz"
                type="text"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                placeholder="e.g. UTC+1, IST, EST"
                className="app-input"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--color-ink-muted)] border-b border-[var(--color-border)] pb-2">
            Trade &amp; Registration Details (Optional)
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="biz-tax" className="app-label">
                Business Registration / Tax ID
              </label>
              <input
                id="biz-tax"
                type="text"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                placeholder="e.g. VAT, GST, EIN, or CRN"
                className="app-input"
              />
            </div>
            <div>
              <label htmlFor="biz-cert" className="app-label">
                Certifications
              </label>
              <input
                id="biz-cert"
                type="text"
                value={certifications}
                onChange={(e) => setCertifications(e.target.value)}
                placeholder="e.g. ISO 9001, CE, Organic"
                className="app-input"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="biz-payment" className="app-label">
                Payment Terms
              </label>
              <input
                id="biz-payment"
                type="text"
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                placeholder="e.g. Wire/TT, LC, Net 30"
                className="app-input"
              />
            </div>
            <div>
              <label htmlFor="biz-shipping" className="app-label">
                Shipping / Incoterms
              </label>
              <input
                id="biz-shipping"
                type="text"
                value={shippingTerms}
                onChange={(e) => setShippingTerms(e.target.value)}
                placeholder="e.g. EXW, FOB, CIF — Worldwide"
                className="app-input"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting
              ? "Saving..."
              : isEdit
              ? "Save Changes"
              : "Publish Business Profile"}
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

