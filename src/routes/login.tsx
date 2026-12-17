import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { AuthShell } from "@/components/site/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiPost, apiRequest } from "@/lib/api";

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
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await apiPost("/api/auth/login", { email, password });
      toast.success("You are signed in.");
      await navigate({ to: "/dashboard" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onForgotPassword() {
    if (!email.trim()) {
      toast.info("Enter your work email first.");
      return;
    }
    try {
      const result = await apiPost<{ message?: string }>("/api/auth/forgot-password", { email });
      toast.success(result.message || "If this email is registered, a recovery link has been sent.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not request a password reset.");
    }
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
            <button type="button" className="text-xs font-medium text-muted-foreground hover:text-foreground" onClick={onForgotPassword}>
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
