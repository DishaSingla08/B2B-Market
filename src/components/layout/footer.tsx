import Link from "next/link";
import { Globe2 } from "lucide-react";

interface FooterCategory {
  id: string;
  name: string;
  slug: string;
}

interface FooterProps {
  appName: string;
  categories: FooterCategory[];
}

export function Footer({ appName, categories }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-[var(--color-border)] bg-white">
      <div className="app-container py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-brand)] text-white">
                <Globe2 className="h-4 w-4" />
              </span>
              <span className="text-base font-bold text-[var(--color-ink)]">
                {appName}
              </span>
            </Link>
            <p className="text-sm text-[var(--color-ink-muted)] leading-relaxed">
              Global B2B directory helping businesses discover where to sell
              finished products and where to buy raw materials — with complete
              company and shop details.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[var(--color-ink)]">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--color-ink-muted)]">
              <li>
                <Link href="/markets" className="hover:text-[var(--color-brand)] transition-colors">
                  Find Markets (Where to Sell)
                </Link>
              </li>
              <li>
                <Link href="/raw-materials" className="hover:text-[var(--color-brand)] transition-colors">
                  Raw Material Suppliers (Where to Buy)
                </Link>
              </li>
              <li>
                <Link href="/directory" className="hover:text-[var(--color-brand)] transition-colors">
                  All Businesses Directory
                </Link>
              </li>
              <li>
                <Link href="/post" className="hover:text-[var(--color-brand)] transition-colors">
                  Post Your Business
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[var(--color-ink)]">
              Industries
            </h3>
            {categories.length > 0 ? (
              <ul className="mt-3 space-y-2 text-sm text-[var(--color-ink-muted)]">
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`/markets?category=${encodeURIComponent(cat.slug)}`}
                      className="hover:text-[var(--color-brand)] transition-colors"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-[var(--color-ink-muted)]">
                Categories appear here automatically as admins add industries.
              </p>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[var(--color-ink)]">
              Account
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--color-ink-muted)]">
              <li>
                <Link href="/login" className="hover:text-[var(--color-brand)] transition-colors">
                  Log in
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[var(--color-brand)] transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[var(--color-brand)] transition-colors">
                  Business Dashboard
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[var(--color-brand)] transition-colors">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-ink-muted)] sm:flex-row">
          <p>
            &copy; {year} {appName}. Built for global B2B trade across all industries.
          </p>
          <p>Live database-powered directory — zero hardcoded listings.</p>
        </div>
      </div>
    </footer>
  );
}

