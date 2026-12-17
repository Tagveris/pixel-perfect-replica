import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck, Package, PlusCircle, ScanLine, Tags } from "lucide-react";

import { PageHeader, Panel, ProductThumb, StatCard, StatusBadge, noindexHead } from "@/components/app/AppUI";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/dashboard/")({
  head: () => noindexHead("Overview — TAGVERIS Dashboard", "Overview of products, tags and verification activity."),
  component: DashboardOverview,
});

type Product = { id: string; public_code: string; name: string; status: string };
type Stats = { products: number; active_products: number; tags: number; verifications: number };

function DashboardOverview() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiRequest<{ stats: Stats }>("/api/stats"),
      apiRequest<{ products: Product[] }>("/api/products"),
    ]).then(([statsResponse, productsResponse]) => {
      if (cancelled) return;
      setStats(statsResponse.stats);
      setProducts(productsResponse.products || []);
    }).catch((err: unknown) => {
      if (!cancelled) setError(err instanceof Error ? err.message : "Could not load dashboard data.");
    });
    return () => { cancelled = true; };
  }, []);

  return (
    <>
      <PageHeader
        title="Manufacturer overview"
        description="Live overview of your products and verification activity."
        actions={<Button asChild><Link to="/dashboard/products/new"><PlusCircle /> Add product</Link></Button>}
      />

      {error && <p role="alert" className="mb-5 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Registered products" value={stats ? String(stats.products) : "—"} icon={Package} />
        <StatCard label="Active products" value={stats ? String(stats.active_products) : "—"} icon={BadgeCheck} />
        <StatCard label="Assigned tags" value={stats ? String(stats.tags) : "—"} icon={Tags} />
        <StatCard label="Verification scans" value={stats ? String(stats.verifications) : "—"} icon={ScanLine} />
      </div>

      <Panel className="mt-6" title="Your products" action={<Link to="/dashboard/products" className="text-xs font-medium text-teal-strong hover:underline">View all</Link>}>
        {products.length ? (
          <ul className="divide-y">
            {products.slice(0, 6).map((product) => (
              <li key={product.id}>
                <Link to="/dashboard/products/$productId" params={{ productId: product.id }} className="flex items-center gap-4 px-5 py-3 hover:bg-muted/50">
                  <ProductThumb />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{product.name}</p>
                    <p className="font-mono text-xs text-muted-foreground">{product.public_code}</p>
                  </div>
                  <StatusBadge status={product.status === "revoked" ? "inactive" : product.status} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-8 text-center text-sm text-muted-foreground">{stats ? "No products yet. Add your first product to get started." : "Loading your products…"}</div>
        )}
      </Panel>
    </>
  );
}
