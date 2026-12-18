import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, Package, ScanLine, Tags } from "lucide-react";

import { MiniBars, PageHeader, Panel, StatCard, noindexHead } from "@/components/app/AppUI";
import { adminGet } from "@/lib/auth-api";

export const Route = createFileRoute("/admin/")({
  head: () => noindexHead("Admin Overview — TAGVERIS", "Live platform manufacturers, products, tags and activity."),
  component: AdminOverview,
});

type OverviewData = {
  overview: {
    manufacturers: { total: number; pending: number };
    products: { total: number; active: number };
    tags: { total: number; active: number };
    verifications_14d: number;
  };
  recent_audit: Array<{ id: string; action: string; entity_type: string | null; entity_id: string | null; actor_role: string | null; created_at: string }>;
};

function AdminOverview() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    adminGet<OverviewData>("overview").then(setData).catch((e) => setError(e instanceof Error ? e.message : "Could not load admin overview."));
  }, []);
  const o = data?.overview;
  const fmt = (n: number) => n.toLocaleString("en-GB");
  return (
    <>
      <PageHeader title="Platform overview" description="Live totals from the TAGVERIS preview database." />
      {error && <p role="alert" className="mb-4 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Manufacturers" value={fmt(o?.manufacturers.total ?? 0)} delta={o ? `${fmt(o.manufacturers.pending)} pending approval` : "Loading"} icon={Building2} />
        <StatCard label="Registered products" value={fmt(o?.products.total ?? 0)} icon={Package} />
        <StatCard label="Registered tags" value={fmt(o?.tags.total ?? 0)} icon={Tags} />
        <StatCard label="Verifications (14 days)" value={fmt(o?.verifications_14d ?? 0)} icon={ScanLine} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Database status">
          <div className="p-5 text-sm text-muted-foreground">
            {data ? `Preview database connected. ${fmt(o?.products.active ?? 0)} active products and ${fmt(o?.tags.active ?? 0)} active tags.` : "Loading live database metrics…"}
          </div>
        </Panel>
        <Panel title="Recent audit events" action={<Link to="/admin/audit" className="text-xs font-medium text-teal-strong hover:underline">View log</Link>}>
          <ul className="divide-y">
            {(data?.recent_audit ?? []).slice(0, 5).map((e) => (
              <li key={e.id} className="px-5 py-3">
                <p className="font-mono text-xs text-teal-strong">{e.action}</p>
                <p className="text-sm">{e.entity_type ?? "event"} · {e.entity_id ?? "—"}</p>
                <p className="text-xs text-muted-foreground">{e.actor_role ?? "system"} · {new Date(e.created_at).toLocaleString()}</p>
              </li>
            ))}
            {!data?.recent_audit.length && <li className="px-5 py-4 text-sm text-muted-foreground">{data ? "No audit events recorded." : "Loading…"}</li>}
          </ul>
        </Panel>
      </div>
    </>
  );
}
