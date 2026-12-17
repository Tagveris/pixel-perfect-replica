import { useEffect, useState } from "react";
import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { Activity, Building2, LayoutDashboard, Package, ScrollText, Tags } from "lucide-react";

import { AppShell, type AppNavItem } from "@/components/app/AppShell";
import { noindexHead } from "@/components/app/AppUI";
import { apiRequest } from "@/lib/api";

export const Route = createFileRoute("/admin")({
  head: () => noindexHead("Admin — TAGVERIS", "TAGVERIS platform administration."),
  component: AdminLayout,
});

const NAV: AppNavItem[] = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/manufacturers", label: "Manufacturers", icon: Building2 },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/tags", label: "Tag inventory", icon: Tags },
  { to: "/admin/activity", label: "Verification activity", icon: Activity },
  { to: "/admin/audit", label: "Audit log", icon: ScrollText },
];

type Session = { authenticated: boolean; admin?: boolean; user: { email: string; role: string } | null };

function AdminLayout() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isLogin = pathname === "/admin/login";
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isLogin) return;
    let cancelled = false;
    apiRequest<Session>("/api/auth/session").then((result) => {
      if (cancelled) return;
      if (!result.authenticated || !result.admin || result.user?.role !== "admin") {
        void navigate({ to: "/admin/login", replace: true });
        return;
      }
      setSession(result);
    }).catch((err: unknown) => {
      if (!cancelled) setError(err instanceof Error ? err.message : "Could not verify administrator session.");
    });
    return () => { cancelled = true; };
  }, [isLogin, navigate]);

  if (isLogin) return <Outlet />;
  if (error) return <div className="grid min-h-screen place-items-center p-6 text-center text-sm text-destructive">{error}</div>;
  if (!session) return <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">Verifying administrator access…</div>;

  return (
    <AppShell area="Admin" account={{ name: session.user?.email || "TAGVERIS Operations", detail: "Authenticated administrator" }} nav={NAV} notice="">
      <Outlet />
    </AppShell>
  );
}
