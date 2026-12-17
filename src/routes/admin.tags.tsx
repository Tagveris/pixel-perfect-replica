import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { PageHeader, Panel, StatusBadge, TableWrap, noindexHead } from "@/components/app/AppUI";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/admin/tags")({
  head: () => noindexHead("Tag Inventory — TAGVERIS Admin", "NFC/QR tags registered on the platform."),
  component: AdminTags,
});

type Tag = { id: string; tag_uid: string; tag_type: string; status: string; product_name: string; public_code: string; product_id: string; scan_count: number };

function AdminTags() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<{ tags: Tag[] }>("/api/tags")
      .then((result) => setTags(result.tags || []))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load tag inventory."));
  }, []);

  return (
    <>
      <PageHeader title="NFC/QR tag inventory" description="Live tag records registered across the platform." />
      {error && <p role="alert" className="mb-5 text-sm text-destructive">{error}</p>}
      <Panel>
        <TableWrap>
          <Table>
            <TableHeader><TableRow><TableHead>Tag identifier</TableHead><TableHead>Type</TableHead><TableHead>Product</TableHead><TableHead>Scans</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>
              {tags.map((tag) => (
                <TableRow key={tag.id}>
                  <TableCell className="font-mono text-xs">{tag.tag_uid}</TableCell>
                  <TableCell className="uppercase">{tag.tag_type}</TableCell>
                  <TableCell><p className="font-medium">{tag.product_name}</p><p className="font-mono text-xs text-muted-foreground">{tag.public_code}</p></TableCell>
                  <TableCell className="font-mono">{tag.scan_count}</TableCell>
                  <TableCell><StatusBadge status={tag.status} /></TableCell>
                </TableRow>
              ))}
              {!tags.length && <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">{error ? "Unable to load tag inventory." : "Loading tags…"}</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableWrap>
      </Panel>
    </>
  );
}
