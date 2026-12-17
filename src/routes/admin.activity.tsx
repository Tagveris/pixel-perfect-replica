import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { PageHeader, Panel, StatusBadge, TableWrap, noindexHead } from "@/components/app/AppUI";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/admin/activity")({
  head: () => noindexHead("Verification Activity — TAGVERIS Admin", "Platform-wide verification scans."),
  component: AdminActivity,
});

type Verification = { id: string; created_at: string; public_code: string | null; product_name: string | null; country: string | null; region: string | null; city: string | null; result: string };

function AdminActivity() {
  const [rows, setRows] = useState<Verification[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<{ verifications: Verification[] }>("/api/admin/verifications")
      .then((result) => setRows(result.verifications || []))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load verification activity."));
  }, []);

  return (
    <>
      <PageHeader title="Verification activity" description="Latest live verification checks across all manufacturers." />
      {error && <p role="alert" className="mb-5 text-sm text-destructive">{error}</p>}
      <Panel>
        <TableWrap>
          <Table>
            <TableHeader><TableRow><TableHead>Time</TableHead><TableHead>Product</TableHead><TableHead>Location</TableHead><TableHead>Result</TableHead></TableRow></TableHeader>
            <TableBody>
              {rows.map((scan) => (
                <TableRow key={scan.id}>
                  <TableCell className="whitespace-nowrap font-mono text-xs">{scan.created_at}</TableCell>
                  <TableCell><p className="font-medium">{scan.product_name || "Unknown product"}</p><p className="font-mono text-xs text-muted-foreground">{scan.public_code || "—"}</p></TableCell>
                  <TableCell>{[scan.city, scan.region, scan.country].filter(Boolean).join(", ") || "Unknown"}</TableCell>
                  <TableCell><StatusBadge status={scan.result} /></TableCell>
                </TableRow>
              ))}
              {!rows.length && <TableRow><TableCell colSpan={4} className="py-10 text-center text-muted-foreground">{error ? "Unable to load activity." : "Loading verification activity…"}</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableWrap>
      </Panel>
    </>
  );
}
