import { useEffect, useState } from "react";
import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { History, LayoutDashboard, Package, PlusCircle, Settings, Tags } from "lucide-react";

import { AppShell, type AppNavItem } from "@/components/app/AppShell";
import { noindexHead } from "@/components/app/AppUI";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/dashboard")({
  head: () => noindexHead("Manufacturer Dashboard — TAGVERIS", "Manage registered products, NFC/QR tags and verification history."),
  component: DashboardLayout,
});

const NAV: AppNavItem[] = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/dashboard/products", label: "Products", icon: Package, exact: true },
  { to: "/dashboard/products/new", label: "Add product", icon: PlusCircle },
  { to: "/dashboard/tags", label: "Tags", icon: Tags },
  { to: "/dashboard/scans", label: "Scan history", icon: History },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
];

type Session = {
  authenticated: boolean;
  user: { email: string; role: string } | null;
  manufacturer: { company_name: string; status: string; country?: string | null } | null;
};

function DashboardLayout() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiRequest<Session>("/api/auth/session")
      .then((result) => {
        if (cancelled) return;
        if (!result.authenticated || !result.user) {
          void navigate({ to: "/login", replace: true });
          return;
        }
        setSession(result);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => { cancelled = true; };
  }, [navigate]);

  if (failed) return <div className="grid min-h-screen place-items-center p-6 text-center text-sm text-muted-foreground">Could not connect to your account. Please refresh and try again.</div>;
  if (!session) return <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">Loading your TAGVERIS account…</div>;

  const manufacturerName = session.manufacturer?.company_name || session.user.email;
  const accountDetail = session.manufacturer?.status === "active" ? "Manufacturer account" : "Awaiting company approval";

  return (
    <AppShell
      area="Manufacturer"
      account={{ name: manufacturerName, detail: accountDetail }}
      nav={NAV}
      notice=""
    >
      <Outlet />
    </AppShell>
  );
}
