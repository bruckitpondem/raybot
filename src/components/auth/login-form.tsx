"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth-context";

export function LoginForm() {
  const { login, user, hydrated } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromRaw = searchParams.get("from");
  const from =
    fromRaw && fromRaw.startsWith("/") && !fromRaw.startsWith("//")
      ? fromRaw
      : "/chat";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (hydrated && user) router.replace(from);
  }, [hydrated, user, router, from]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const r = await login(email, password);
      if (r.ok) router.push(from);
      else setError(r.error);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-[100dvh] w-full min-w-0 flex-col items-center justify-center bg-white px-4 py-12 sm:px-6 sm:py-16">
      <div className="w-full min-w-0 max-w-[min(100%,var(--form-max-width,24rem))]">
        <Link
          href="/"
          className="mb-10 inline-block text-sm font-semibold text-[#171717] hover:opacity-80"
        >
          ← RayBot
        </Link>
        <h1 className="mb-1 text-2xl font-bold text-[#171717]">Log in</h1>
        <p className="mb-8 text-sm text-[#666666]">Use your account to continue.</p>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label htmlFor="login-email">Email</Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="login-password">Password</Label>
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>
          {error ? (
            <p className="text-sm text-[#c53030]" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit" variant="primary" className="w-full" disabled={pending}>
            {pending ? "Signing in…" : "Log in"}
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-[#666666]">
          No account?{" "}
          <Link href={`/signup?from=${encodeURIComponent(from)}`} className="text-[#F64C63] font-medium hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
