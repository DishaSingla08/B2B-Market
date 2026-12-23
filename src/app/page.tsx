import { Globe2, Database, ShieldCheck, Layers } from "lucide-react";
import { appConfig } from "@/lib/env";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function HomePage() {
  return (
    <main className="app-container py-16">
      <div className="mx-auto max-w-3xl text-center">
        <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
          <Badge variant="brand">
            <Globe2 className="h-3.5 w-3.5" />
            Global B2B Platform
          </Badge>
          <Badge variant="buy">Raw Material Sourcing</Badge>
          <Badge variant="sell">Market Discovery</Badge>
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-[var(--color-ink)] sm:text-5xl">
          {appConfig.name}
        </h1>
        <p className="mt-4 text-base text-[var(--color-ink-muted)] sm:text-lg">
          Project foundation is set up and ready. No sample or hardcoded
          business records are placed in the code — live data will be connected
          from the database starting in Phase 3.
        </p>
      </div>

      <section className="mx-auto mt-12 grid max-w-4xl gap-5 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <Layers className="h-5 w-5 text-[var(--color-brand)]" />
            <CardTitle>Starter Ready</CardTitle>
            <CardDescription>
              Next.js App Router, TypeScript, Tailwind CSS, and shared UI
              components are configured.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant="verified">Phase 2 Setup Complete</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Database className="h-5 w-5 text-[var(--color-buy)]" />
            <CardTitle>Database Next</CardTitle>
            <CardDescription>
              Prisma schema, SQLite connection, and CRUD API routes will be
              built in Phase 3.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant="neutral">Pending Phase 3</Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <ShieldCheck className="h-5 w-5 text-[var(--color-sell)]" />
            <CardTitle>Zero Hardcoding</CardTitle>
            <CardDescription>
              All shops, products, raw materials, categories, currencies, and
              accounts will load dynamically.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Badge variant="brand">Dynamic Architecture</Badge>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}

