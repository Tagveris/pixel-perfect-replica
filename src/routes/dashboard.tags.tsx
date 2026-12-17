import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ShoppingBag, Nfc, QrCode, Tags } from "lucide-react";

import { PageHeader, Panel, StatCard, StatusBadge, TableWrap, noindexHead } from "@/components/app/AppUI";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/dashboard/tags")({
  head: () => noindexHead("Tags — TAGVERIS Dashboard", "NFC and QR tags in your account and their assigned products."),
  component: TagsPage,
});

type Tag = {
  id: string;
  tag_uid: string;
  tag_type: string;
  status: string;
  product_id: string;
  product_name: string;
  public_code: string;
  scan_count: number;
};

function TagsPage() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ tags: Tag[] }>("/api/tags")
      .then((response) => setTags(response.tags || []))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load tags."))
      .finally(() => setLoading(false));
  }, []);

  const active = tags.filter((tag) => tag.status === "active");
  const nfc = tags.filter((tag) => tag.tag_type === "nfc");
  const qr = tags.filter((tag) => tag.tag_type === "qr");

  return (
    <>
      <PageHeader title="NFC & QR tags" description="Live tags registered to your account and the products they're linked to." actions={<Button asChild variant="outline"><Link to="/shop"><ShoppingBag /> Order physical tags</Link></Button>} />
      {error && <p role="alert" className="mb-5 text-sm text-destructive">{error}</p>}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total tags" value={loading ? "—" : String(tags.length)} icon={Tags} />
        <StatCard label="NFC" value={loading ? "—" : String(nfc.length)} icon={Nfc} />
        <StatCard label="QR" value={loading ? "—" : String(qr.length)} icon={QrCode} />
      </div>
      <Panel>
        <TableWrap>
          <Table>
            <TableHeader><TableRow><TableHead>Tag ID</TableHead><TableHead>Type</TableHead><TableHead>Product</TableHead><TableHead>Scans</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {loading && <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">Loading tags…</TableCell></TableRow>}
              {!loading && tags.map((tag) => (
                <TableRow key={tag.id}>
                  <TableCell className="font-mono text-xs">{tag.tag_uid}</TableCell>
                  <TableCell className="uppercase">{tag.tag_type}</TableCell>
                  <TableCell><Link to="/dashboard/products/$productId" params={{ productId: tag.product_id }} className="hover:underline">{tag.product_name}</Link><p className="font-mono text-xs text-muted-foreground">{tag.public_code}</p></TableCell>
                  <TableCell className="font-mono">{tag.scan_count}</TableCell>
                  <TableCell><StatusBadge status={tag.status} /></TableCell>
                </TableRow>
              ))}
              {!loading && !error && !tags.length && <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">No tags yet. Add a product and generate its first QR or NFC tag.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableWrap>
      </Panel>
    </>
  );
}
