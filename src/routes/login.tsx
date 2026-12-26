import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";

import { AuthShell } from "@/components/site/AuthShell";
import { loginWithPassword } from "@/lib/auth-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log in — TAGVERIS manufacturer account" },
      { name: "description", content: "Log in to your TAGVERIS manufacturer account to manage products, tags and verifications." },
      { property: "og:title", content: "Log in to TAGVERIS" },
      { property: "og:description", content: "Access your TAGVERIS manufacturer dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [busy, setBusy] = useState(false);
  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await loginWithPassword(email, password);
      toast.success("Signed in successfully.");
      window.location.assign("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to sign in.");
    } finally { setBusy(false); }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle={
        <>
          New to TAGVERIS?{" "}
          <Link to="/register" className="font-medium text-foreground underline underline-offset-4">
            Create a manufacturer account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Work email</Label>
          <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.eu" className="h-11" />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <button
              type="button"
              className="text-xs font-medium text-muted-foreground hover:text-foreground"
              onClick={() => toast.info("Password reset will be available when accounts open.")}
            >
              Forgot password?
            </button>
          </div>
          <Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="h-11" />
        </div>
        <Button type="submit" size="xl" className="w-full" disabled={busy}>{busy ? "Signing in…" : "Log in"}</Button>
      </form>


    </AuthShell>
  );
}
