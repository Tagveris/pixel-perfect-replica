import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";

import { PageHeader, Panel, TableWrap, noindexHead } from "@/components/app/AppUI";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/admin/audit")({
  head: () => noindexHead("Audit Log — TAGVERIS Admin", "Chronological record of administrative actions."),
  component: AdminAudit,
});

type AuditEvent = { id: string; actor_user_id: string | null; actor_role: string | null; action: string; entity_type: string | null; entity_id: string | null; created_at: string };

function AdminAudit() {
  const [q, setQ] = useState("");
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<{ audit: AuditEvent[] }>("/api/admin/audit")
      .then((result) => setEvents(result.audit || []))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load audit log."));
  }, []);

  const rows = useMemo(() => events.filter((event) => `${event.actor_user_id || ""} ${event.actor_role || ""} ${event.action} ${event.entity_type || ""} ${event.entity_id || ""}`.toLowerCase().includes(q.toLowerCase())), [events, q]);

  return (
    <>
      <PageHeader title="Audit log" description="Recorded administrative and account actions." />
      {error && <p role="alert" className="mb-5 text-sm text-destructive">{error}</p>}
      <Panel>
        <div className="border-b p-4"><div className="relative max-w-xs"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by actor, action or target" className="pl-9" aria-label="Filter audit log" /></div></div>
        <TableWrap>
          <Table>
            <TableHeader><TableRow><TableHead>Time</TableHead><TableHead>Actor</TableHead><TableHead>Action</TableHead><TableHead>Target</TableHead></TableRow></TableHeader>
            <TableBody>
              {rows.map((event) => (
                <TableRow key={event.id}>
                  <TableCell className="whitespace-nowrap font-mono text-xs">{event.created_at}</TableCell>
                  <TableCell>{event.actor_role || "System"}<p className="font-mono text-xs text-muted-foreground">{event.actor_user_id || "—"}</p></TableCell>
                  <TableCell><span className="rounded bg-teal-soft px-1.5 py-0.5 font-mono text-xs text-teal-strong">{event.action}</span></TableCell>
                  <TableCell>{event.entity_type || "—"} · {event.entity_id || "—"}</TableCell>
                </TableRow>
              ))}
              {!rows.length && <TableRow><TableCell colSpan={4} className="py-10 text-center text-muted-foreground">{error ? "Unable to load audit log." : "No matching audit events."}</TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableWrap>
      </Panel>
    </>
  );
}
