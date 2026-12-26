import { useState, type FormEvent } from "react";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getCurrentSession, adminLogin } from "@/lib/auth-api";
import { noindexHead } from "@/components/app/AppUI";

export const Route = createFileRoute("/admin-login")({
  head: () => noindexHead("Administrator sign in — TAGVERIS", "Secure administrator access."),
  beforeLoad: async () => {
    const session = await getCurrentSession();
    if (session.authenticated && session.admin && session.user?.role === "admin") {
      throw redirect({ to: "/admin" });
    }
  },
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await adminLogin(email, password);
      if (result.user?.role !== "admin") throw new Error("Administrator account required.");
      toast.success("Administrator signed in.");
      await navigate({ to: "/admin" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Administrator sign-in failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 py-10">
      <section className="w-full max-w-md rounded-xl border bg-card p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-strong">TAGVERIS</p>
        <h1 className="mt-3 text-2xl font-semibold">Administrator sign in</h1>
        <p className="mt-2 text-sm text-muted-foreground">Preview environment · restricted access</p>
        <form onSubmit={submit} className="mt-7 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="admin-email">Email</Label>
            <Input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="admin-password">Password</Label>
            <Input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
          </div>
          <Button type="submit" className="w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in securely"}</Button>
        </form>
      </section>
    </main>
  );
}
