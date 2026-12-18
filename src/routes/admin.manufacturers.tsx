import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";

import { PageHeader, Panel, StatusBadge, TableWrap, noindexHead } from "@/components/app/AppUI";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminGet, adminSetManufacturerStatus } from "@/lib/auth-api";

type Manufacturer = { id: string; company_name: string; contact_email: string; country: string | null; website: string | null; status: string; created_at: string };

export const Route = createFileRoute("/admin/manufacturers")({
  head: () => noindexHead("Manufacturers — TAGVERIS Admin", "Manage manufacturer accounts."),
  component: AdminManufacturers,
});

function AdminManufacturers() {
  const [rows, setRows] = useState<Manufacturer[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  async function load() {
    try { const result = await adminGet<{ items: Manufacturer[] }>("manufacturers"); setRows(result.items ?? []); setError(""); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load manufacturers."); }
  }
  useEffect(() => { void load(); }, []);
  async function setStatus(id: string, status: "active" | "rejected" | "blocked") {
    setBusy(id);
    try {
      await adminSetManufacturerStatus(id, status);
      toast.success(`Manufacturer status changed to ${status}.`);
      await load();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Status update failed."); }
    finally { setBusy(""); }
  }
  return (
    <>
      <PageHeader title="Manufacturer management" description="Live manufacturer accounts. Approve, reject or block access." />
      {error && <p role="alert" className="mb-4 text-sm text-destructive">{error}</p>}
      <Panel>
        <TableWrap>
          <Table>
            <TableHeader><TableRow><TableHead>Company</TableHead><TableHead>Email</TableHead><TableHead>Country</TableHead><TableHead>Joined</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {rows.map((m) => <TableRow key={m.id}>
                <TableCell className="font-medium">{m.company_name}</TableCell>
                <TableCell>{m.contact_email}</TableCell>
                <TableCell>{m.country || "—"}</TableCell>
                <TableCell className="font-mono text-xs">{new Date(m.created_at).toLocaleDateString()}</TableCell>
                <TableCell><StatusBadge status={m.status} /></TableCell>
                <TableCell><div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" disabled={busy === m.id || m.status === "active"} onClick={() => void setStatus(m.id, "active")}>Approve</Button>
                  <Button size="sm" variant="outline" disabled={busy === m.id || m.status === "rejected"} onClick={() => void setStatus(m.id, "rejected")}>Reject</Button>
                  <Button size="sm" variant="destructive" disabled={busy === m.id || m.status === "blocked"} onClick={() => void setStatus(m.id, "blocked")}>Block</Button>
                </div></TableCell>
              </TableRow>)}
              {!rows.length && <TableRow><TableCell colSpan={6} className="py-8 text-center text-muted-foreground">No manufacturers found.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableWrap>
      </Panel>
    </>
  );
}
