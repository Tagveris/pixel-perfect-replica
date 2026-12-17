import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, Package, ScanLine, Tags } from "lucide-react";

import { PageHeader, Panel, StatCard, noindexHead } from "@/components/app/AppUI";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/admin/")({
  head: () => noindexHead("Admin Overview — TAGVERIS", "Platform-wide manufacturers, products, tags and activity."),
  component: AdminOverview,
});

type Stats = { manufacturers: number; pending_manufacturers: number; products: number; tags: number; verifications: number };
type Audit = { action: string; entity_type: string | null; entity_id: string | null; actor_role: string | null; created_at: string };

function AdminOverview() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [audit, setAudit] = useState<Audit[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      apiRequest<{ stats: Stats }>("/api/admin/overview"),
      apiRequest<{ audit: Audit[] }>("/api/admin/audit"),
    ]).then(([summary, log]) => {
      setStats(summary.stats);
      setAudit(log.audit || []);
    }).catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load platform overview."));
  }, []);

  return (
    <>
      <PageHeader title="Platform overview" description="Live manufacturer, product, tag and verification metrics." />
      {error && <p role="alert" className="mb-5 text-sm text-destructive">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Manufacturers" value={stats ? String(stats.manufacturers) : "—"} delta={stats ? `${stats.pending_manufacturers} pending approval` : undefined} icon={Building2} />
        <StatCard label="Registered products" value={stats ? String(stats.products) : "—"} icon={Package} />
        <StatCard label="Registered tags" value={stats ? String(stats.tags) : "—"} icon={Tags} />
        <StatCard label="Verifications" value={stats ? String(stats.verifications) : "—"} icon={ScanLine} />
      </div>
      <Panel className="mt-6" title="Recent audit events" action={<Link to="/admin/audit" className="text-xs font-medium text-teal-strong hover:underline">View log</Link>}>
        <ul className="divide-y">
          {audit.slice(0, 8).map((event, index) => (
            <li key={event.created_at + event.action + index} className="px-5 py-3">
              <p className="font-mono text-xs text-teal-strong">{event.action}</p>
              <p className="text-sm">{event.entity_type || "Platform"} · {event.entity_id || "—"}</p>
              <p className="text-xs text-muted-foreground">{event.actor_role || "System"} · {event.created_at}</p>
            </li>
          ))}
          {!audit.length && <li className="px-5 py-8 text-center text-sm text-muted-foreground">{stats ? "No audit events yet." : "Loading audit log…"}</li>}
        </ul>
      </Panel>
    </>
  );
}
