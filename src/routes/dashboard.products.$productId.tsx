import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink, Plus, Ban } from "lucide-react";
import { toast } from "sonner";

import { PageHeader, Panel, StatusBadge, noindexHead } from "@/components/app/AppUI";
import { Button } from "@/components/ui/button";
import { apiPost, apiRequest } from "@/lib/api";

export const Route = createFileRoute("/dashboard/products/$productId")({
  head: () => noindexHead("Product — TAGVERIS Dashboard", "Product details, assigned tags and digital product passport."),
  component: ProductDetailPage,
});

type Product = {
  id: string;
  public_code: string;
  name: string;
  sku: string | null;
  category: string | null;
  description: string | null;
  status: string;
  batch_number: string | null;
  manufactured_on: string | null;
};
type Dpp = {
  composition?: string | null;
  origin_country?: string | null;
  batch_number?: string | null;
  manufactured_on?: string | null;
  supplier?: string | null;
  care?: string | null;
};
type Tag = { id: string; tag_uid: string; tag_type: string; status: string; scan_count: number };
type Detail = { product: Product; dpp: Dpp | null; tags: Tag[]; dpp_completeness: { complete: boolean; missing: string[] } };

export function ProductDetailPage() {
  const { productId } = Route.useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = useState<Detail | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const result = await apiRequest<Detail>(`/api/products/${encodeURIComponent(productId)}`);
      setDetail(result);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load product.");
    }
  }

  useEffect(() => { void load(); }, [productId]);

  async function addTag() {
    if (!detail) return;
    setBusy(true);
    try {
      await apiPost("/api/tags", { product_id: productId, tag_type: "qr" });
      toast.success("New QR tag assigned.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create tag.");
    } finally { setBusy(false); }
  }

  async function revokeTag(tagId: string) {
    setBusy(true);
    try {
      await apiPost(`/api/tags/${encodeURIComponent(tagId)}/revoke`, {});
      toast.success("Tag revoked.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not revoke tag.");
    } finally { setBusy(false); }
  }

  async function activateProduct() {
    setBusy(true);
    try {
      await apiRequest(`/api/products/${encodeURIComponent(productId)}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "active" }),
      });
      toast.success("Product activated.");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Product could not be activated.");
    } finally { setBusy(false); }
  }

  if (error) return <div className="py-16 text-center"><p className="text-sm text-destructive">{error}</p><Link to="/dashboard/products" className="mt-3 inline-block text-sm text-teal-strong hover:underline">Back to products</Link></div>;
  if (!detail) return <div className="py-16 text-center text-sm text-muted-foreground">Loading product…</div>;

  const { product, dpp, tags, dpp_completeness } = detail;
  return (
    <>
      <Link to="/dashboard/products" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Products</Link>
      <PageHeader
        title={product.name}
        description={<span className="font-mono text-sm">{product.public_code}</span>}
        actions={
          <>
            <Button asChild variant="outline"><Link to="/verify" search={{ id: product.public_code }}>Public verification <ExternalLink /></Link></Button>
            {product.status !== "active" && <Button onClick={activateProduct} disabled={busy || !dpp_completeness.complete}>Activate product</Button>}
          </>
        }
      />
      {product.status !== "active" && !dpp_completeness.complete && (
        <div className="mb-6 rounded-xl border border-warning/40 bg-warning-soft p-4 text-sm">
          Complete the digital product passport before activation: {dpp_completeness.missing.join(", ")}.
        </div>
      )}
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Product details">
          <dl className="grid gap-5 p-5 sm:grid-cols-2">
            <div><dt className="text-xs text-muted-foreground">Status</dt><dd className="mt-1"><StatusBadge status={product.status} /></dd></div>
            <div><dt className="text-xs text-muted-foreground">SKU</dt><dd className="mt-1 font-mono text-sm">{product.sku || "—"}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Category</dt><dd className="mt-1 text-sm">{product.category || "—"}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Batch</dt><dd className="mt-1 font-mono text-sm">{product.batch_number || dpp?.batch_number || "—"}</dd></div>
            <div className="sm:col-span-2"><dt className="text-xs text-muted-foreground">Description</dt><dd className="mt-1 text-sm">{product.description || "No description provided."}</dd></div>
          </dl>
        </Panel>
        <Panel title="Digital product passport">
          <dl className="grid gap-4 p-5 sm:grid-cols-2">
            {[
              ["Composition", dpp?.composition],
              ["Country of origin", dpp?.origin_country],
              ["Manufactured on", dpp?.manufactured_on || product.manufactured_on],
              ["Batch number", dpp?.batch_number || product.batch_number],
              ["Supplier", dpp?.supplier],
              ["Care instructions", dpp?.care],
            ].map(([label, value]) => <div key={label}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 text-sm">{value || "Not provided"}</dd></div>)}
          </dl>
        </Panel>
        <Panel title="Assigned tags" action={<Button size="sm" onClick={addTag} disabled={busy}><Plus className="h-4 w-4" /> Add QR tag</Button>}>
          <div className="divide-y">
            {tags.map((tag) => (
              <div key={tag.id} className="flex items-center justify-between gap-3 p-4">
                <div><p className="font-mono text-sm">{tag.tag_uid}</p><p className="text-xs text-muted-foreground">{tag.tag_type.toUpperCase()} · {tag.scan_count} scans</p><div className="mt-1"><StatusBadge status={tag.status} /></div></div>
                {tag.status === "active" && <Button size="sm" variant="outline" disabled={busy} onClick={() => revokeTag(tag.id)}><Ban className="h-4 w-4" /> Revoke</Button>}
              </div>
            ))}
            {!tags.length && <p className="p-5 text-sm text-muted-foreground">No tags assigned yet.</p>}
          </div>
        </Panel>
      </div>
    </>
  );
}
