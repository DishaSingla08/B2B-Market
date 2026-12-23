"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Globe2,
  Menu,
  X,
  PlusCircle,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
  LogIn,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/types";

export interface NavUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface NavbarProps {
  appName: string;
  initialUser: NavUser | null;
}

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/markets", label: "Find Markets" },
  { href: "/raw-materials", label: "Raw Materials" },
  { href: "/directory", label: "Directory" },
];

export function Navbar({ appName, initialUser }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setMobileOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="app-container flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-brand)] text-white shadow-xs">
            <Globe2 className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight text-[var(--color-ink)]">
            {appName}
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1" aria-label="Main">
          {navLinks.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-blue-50 text-[var(--color-brand)]"
                    : "text-[var(--color-ink-muted)] hover:bg-slate-100 hover:text-[var(--color-ink)]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          {initialUser ? (
            <>
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Button>
              </Link>
              {initialUser.role === "ADMIN" ? (
                <Link href="/admin">
                  <Button variant="ghost" size="sm">
                    <ShieldCheck className="h-4 w-4 text-[var(--color-verified)]" />
                    Admin
                  </Button>
                </Link>
              ) : null}
              <Link href="/post">
                <Button variant="primary" size="sm">
                  <PlusCircle className="h-4 w-4" />
                  Post Business
                </Button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                disabled={signingOut}
                title={`Signed in as ${initialUser.email}`}
              >
                <LogOut className="h-4 w-4" />
                {signingOut ? "..." : "Logout"}
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  <LogIn className="h-4 w-4" />
                  Log in
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="outline" size="sm">
                  Sign up
                </Button>
              </Link>
              <Link href="/post">
                <Button variant="primary" size="sm">
                  <PlusCircle className="h-4 w-4" />
                  Post Business
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-ink)] hover:bg-slate-100"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="md:hidden border-t border-[var(--color-border)] bg-white">
          <div className="app-container flex flex-col gap-1 py-4">
            {navLinks.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-blue-50 text-[var(--color-brand)]"
                      : "text-[var(--color-ink-muted)] hover:bg-slate-100 hover:text-[var(--color-ink)]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="my-2 border-t border-[var(--color-border)]" />

            {initialUser ? (
              <div className="flex flex-col gap-2">
                <p className="px-3.5 text-xs text-[var(--color-ink-muted)]">
                  Signed in as <strong className="text-[var(--color-ink)]">{initialUser.name}</strong>
                </p>
                <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full justify-start">
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Button>
                </Link>
                {initialUser.role === "ADMIN" ? (
                  <Link href="/admin" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full justify-start">
                      <ShieldCheck className="h-4 w-4 text-[var(--color-verified)]" />
                      Admin Console
                    </Button>
                  </Link>
                ) : null}
                <Link href="/post" onClick={() => setMobileOpen(false)}>
                  <Button variant="primary" className="w-full justify-start">
                    <PlusCircle className="h-4 w-4" />
                    Post Business / Listing
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-[var(--color-danger)] hover:bg-red-50 hover:text-[var(--color-danger)]"
                  onClick={handleLogout}
                  disabled={signingOut}
                >
                  <LogOut className="h-4 w-4" />
                  {signingOut ? "Signing out..." : "Logout"}
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link href="/post" onClick={() => setMobileOpen(false)}>
                  <Button variant="primary" className="w-full">
                    <PlusCircle className="h-4 w-4" />
                    Post Business / Listing
                  </Button>
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/login" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full">
                      Log in
                    </Button>
                  </Link>
                  <Link href="/register" onClick={() => setMobileOpen(false)}>
                    <Button variant="secondary" className="w-full">
                      Sign up
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}

