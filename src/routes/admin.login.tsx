import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { AuthShell } from "@/components/site/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiPost } from "@/lib/api";

export const Route = createFileRoute("/admin/login")({
  head: () => ({ meta: [{ title: "Administrator login — TAGVERIS" }, { name: "robots", content: "noindex" }] }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await apiPost("/api/admin/login", { email, password });
      toast.success("Administrator signed in.");
      await navigate({ to: "/admin", replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Administrator sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Administrator access" subtitle={<>Restricted TAGVERIS operations account. <Link to="/login" className="font-medium text-foreground underline underline-offset-4">Manufacturer login</Link></>}>
      <form onSubmit={submit} className="space-y-5">
        <div className="space-y-2"><Label htmlFor="admin-email">Administrator email</Label><Input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" /></div>
        <div className="space-y-2"><Label htmlFor="admin-password">Password</Label><Input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="h-11" /></div>
        <Button type="submit" size="xl" className="w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in securely"}</Button>
      </form>
    </AuthShell>
  );
}
