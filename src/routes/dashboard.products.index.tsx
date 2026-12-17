import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PlusCircle, Search } from "lucide-react";

import { PageHeader, Panel, ProductThumb, StatusBadge, TableWrap, noindexHead } from "@/components/app/AppUI";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiRequest } from "@/lib/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/products/")({
  head: () => noindexHead("Products — TAGVERIS Dashboard", "Your registered products and their tags."),
  component: ProductsPage,
});

type Product = {
  id: string;
  public_code: string;
  name: string;
  sku: string | null;
  category: string | null;
  status: "draft" | "active" | "archived" | "revoked";
  tags_count?: number;
};

const FILTERS = ["all", "active", "draft", "archived"] as const;

function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<(typeof FILTERS)[number]>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<{ products: Product[] }>("/api/products")
      .then((response) => setProducts(response.products || []))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load products."))
      .finally(() => setLoading(false));
  }, []);

  const rows = useMemo(() => products.filter((p) => {
    const matchesStatus = status === "all" || p.status === status || (status === "archived" && p.status === "revoked");
    return matchesStatus && `${p.name} ${p.sku || ""} ${p.public_code}`.toLowerCase().includes(q.toLowerCase());
  }), [products, q, status]);

  return (
    <>
      <PageHeader
        title="Registered products"
        description={`${products.length} products in your catalogue`}
        actions={<Button asChild><Link to="/dashboard/products/new"><PlusCircle /> Add product</Link></Button>}
      />
      <Panel>
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, SKU or ID" className="pl-9" aria-label="Search products" />
          </div>
          <div className="inline-flex rounded-lg border bg-surface p-1">
            {FILTERS.map((f) => (
              <button key={f} onClick={() => setStatus(f)} aria-pressed={status === f} className={cn("rounded-md px-3 py-1 text-sm font-medium capitalize", status === f ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground")}>{f}</button>
            ))}
          </div>
        </div>
        <TableWrap>
          <Table>
            <TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Product ID</TableHead><TableHead>Tags</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {loading && <TableRow><TableCell colSpan={4} className="py-10 text-center text-muted-foreground">Loading products…</TableCell></TableRow>}
              {!loading && error && <TableRow><TableCell colSpan={4} className="py-10 text-center text-destructive">{error}</TableCell></TableRow>}
              {!loading && !error && rows.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <Link to="/dashboard/products/$productId" params={{ productId: p.id }} className="flex items-center gap-3 hover:underline">
                      <ProductThumb />
                      <div><p className="font-medium">{p.name}</p><p className="text-xs text-muted-foreground">{p.sku || "No SKU"} · {p.category || "Uncategorised"}</p></div>
                    </Link>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{p.public_code}</TableCell>
                  <TableCell>{p.tags_count ?? 0}</TableCell>
                  <TableCell><StatusBadge status={p.status === "revoked" ? "inactive" : p.status} /></TableCell>
                </TableRow>
              ))}
              {!loading && !error && rows.length === 0 && <TableRow><TableCell colSpan={4} className="py-10 text-center text-muted-foreground">No products match your search.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableWrap>
      </Panel>
    </>
  );
}
