import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHeader, Panel, noindexHead } from "@/components/app/AppUI";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/dashboard/settings")({
  head: () => noindexHead("Account Settings — TAGVERIS Dashboard", "Company profile, notifications and plan."),
  component: SettingsPage,
});

type Session = {
  user: { email: string };
  manufacturer: { company_name: string; country?: string | null; website?: string | null; status: string } | null;
};
type Limits = {
  plan: string;
  limits: { max_product_models: number; max_active_tags: number };
  usage: { products: number; tags: number };
};

function SettingsPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [limits, setLimits] = useState<Limits | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      apiRequest<Session>("/api/auth/session"),
      apiRequest<Limits>("/api/me/limits"),
    ]).then(([account, plan]) => {
      setSession(account);
      setLimits(plan);
    }).catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load account settings."));
  }, []);

  return (
    <>
      <PageHeader title="Account settings" description="Your registered company and current account limits." />
      {error && <p role="alert" className="mb-5 text-sm text-destructive">{error}</p>}
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="Company profile">
          <dl className="grid gap-5 p-5 sm:grid-cols-2">
            <div className="sm:col-span-2"><dt className="text-xs text-muted-foreground">Company name</dt><dd className="mt-1 text-sm font-medium">{session?.manufacturer?.company_name || "Loading…"}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Account email</dt><dd className="mt-1 text-sm">{session?.user.email || "—"}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Country</dt><dd className="mt-1 text-sm">{session?.manufacturer?.country || "—"}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Website</dt><dd className="mt-1 text-sm">{session?.manufacturer?.website || "—"}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Company approval</dt><dd className="mt-1"><Badge variant={session?.manufacturer?.status === "active" ? "teal" : "muted"}>{session?.manufacturer?.status || "Loading…"}</Badge></dd></div>
          </dl>
          <p className="border-t px-5 py-4 text-xs text-muted-foreground">Company profile editing is not exposed by the account API yet. These details are read directly from your account.</p>
        </Panel>
        <Panel title="Plan and usage">
          <div className="p-5">
            <div className="flex items-center justify-between"><p className="font-display text-xl font-semibold">{limits?.plan.toUpperCase() || "Loading…"}</p><Badge variant="teal">Current plan</Badge></div>
            <div className="mt-5 space-y-4">
              <div><div className="flex justify-between text-sm"><span>Product models</span><span className="font-mono">{limits ? `${limits.usage.products} / ${limits.limits.max_product_models}` : "—"}</span></div><div className="mt-2 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-teal" style={{ width: limits ? `${Math.min(100, limits.usage.products / limits.limits.max_product_models * 100)}%` : "0%" }} /></div></div>
              <div><div className="flex justify-between text-sm"><span>Active tags</span><span className="font-mono">{limits ? `${limits.usage.tags} / ${limits.limits.max_active_tags}` : "—"}</span></div><div className="mt-2 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-teal" style={{ width: limits ? `${Math.min(100, limits.usage.tags / limits.limits.max_active_tags * 100)}%` : "0%" }} /></div></div>
            </div>
            <Button asChild variant="outline" className="mt-5 w-full"><Link to="/manufacturers" hash="pricing">Compare plans</Link></Button>
            <p className="mt-3 text-xs text-muted-foreground">Subscription checkout and billing management are not connected yet.</p>
          </div>
        </Panel>
      </div>
    </>
  );
}
