import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { Activity, Building2, LayoutDashboard, Package, ScrollText, Tags } from "lucide-react";

import { AppShell, type AppNavItem } from "@/components/app/AppShell";
import { noindexHead } from "@/components/app/AppUI";
import { adminLogout, getCurrentSession } from "@/lib/auth-api";

export const Route = createFileRoute("/admin")({
  head: () => noindexHead("Admin — TAGVERIS", "TAGVERIS platform administration."),
  beforeLoad: async () => {
    const session = await getCurrentSession();
    if (!session.authenticated || !session.admin || session.user?.role !== "admin") {
      throw redirect({ to: "/admin-login" });
    }
  },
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

function AdminLayout() {
  const signOut = async () => {
    try {
      await adminLogout();
      window.location.assign("/admin-login");
    } catch (error) {
      console.error("Admin sign-out failed", error);
    }
  };
  return (
    <AppShell
      area="Admin"
      account={{ name: "TAGVERIS Operations", detail: "Authenticated administrator" }}
      nav={NAV}
      onSignOut={signOut}
      notice="Administrator session active. All displayed records are loaded from the preview database."
    >
      <Outlet />
    </AppShell>
  );
}
