import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { PageHeader, Panel, ProductThumb, StatusBadge, TableWrap, noindexHead } from "@/components/app/AppUI";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/admin/products")({
  head: () => noindexHead("Products — TAGVERIS Admin", "All registered products across manufacturers."),
  component: AdminProducts,
});

type Product = { id: string; public_code: string; name: string; sku: string | null; category: string | null; status: string; tags_count?: number };

function AdminProducts() {
  const [rows, setRows] = useState<Product[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<{ products: Product[] }>("/api/products")
      .then((result) => setRows(result.products || []))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load products."));
  }, []);

  return (
    <>
      <PageHeader title="Product management" description="Live product catalogue across TAGVERIS manufacturers." />
      {error && <p role="alert" className="mb-5 text-sm text-destructive">{error}</p>}
      <Panel>
        <TableWrap>
          <Table>
            <TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Product ID</TableHead><TableHead>Category</TableHead><TableHead>Tags</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {rows.map((p) => (
                <TableRow key={p.id}>
                  <TableCell><div className="flex items-center gap-3"><ProductThumb /><div><p className="font-medium">{p.name}</p><p className="text-xs text-muted-foreground">{p.sku || "No SKU"}</p></div></div></TableCell>
                  <TableCell className="font-mono text-xs">{p.public_code}</TableCell>
                  <TableCell>{p.category || "—"}</TableCell>
                  <TableCell className="font-mono">{p.tags_count ?? 0}</TableCell>
                  <TableCell><StatusBadge status={p.status === "revoked" ? "inactive" : p.status} /></TableCell>
                </TableRow>
              ))}
              {!rows.length && <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">{error ? "Unable to load products." : "Loading products…"}</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableWrap>
      </Panel>
    </>
  );
}
