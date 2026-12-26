import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Panel, StatusBadge, TableWrap, noindexHead } from "@/components/app/AppUI";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminGet } from "@/lib/auth-api";

type Product = { id: string; public_code: string; name: string; sku: string | null; category: string | null; status: string; created_at: string; company_name: string | null };
export const Route = createFileRoute("/admin/products")({ head: () => noindexHead("Products — TAGVERIS Admin", "All registered products across manufacturers."), component: AdminProducts });
function AdminProducts() {
  const [rows, setRows] = useState<Product[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { adminGet<{items: Product[]}>("products").then(r => setRows(r.items ?? [])).catch(e => setError(e instanceof Error ? e.message : "Could not load products.")); }, []);
  return <><PageHeader title="Product management" description="Every product registered in the preview database." />{error && <p role="alert" className="mb-4 text-sm text-destructive">{error}</p>}<Panel><TableWrap><Table><TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Public code</TableHead><TableHead>Manufacturer</TableHead><TableHead>SKU</TableHead><TableHead>Category</TableHead><TableHead>Status</TableHead><TableHead>Created</TableHead></TableRow></TableHeader><TableBody>{rows.map(p => <TableRow key={p.id}><TableCell className="font-medium">{p.name}</TableCell><TableCell className="font-mono text-xs">{p.public_code}</TableCell><TableCell>{p.company_name || "—"}</TableCell><TableCell>{p.sku || "—"}</TableCell><TableCell>{p.category || "—"}</TableCell><TableCell><StatusBadge status={p.status} /></TableCell><TableCell className="text-xs">{new Date(p.created_at).toLocaleDateString()}</TableCell></TableRow>)}{!rows.length && <TableRow><TableCell colSpan={7} className="py-8 text-center text-muted-foreground">No products found.</TableCell></TableRow>}</TableBody></Table></TableWrap></Panel></>;
}