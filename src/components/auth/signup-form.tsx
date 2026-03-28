"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth-context";

export function SignupForm() {
  const { signup, user, hydrated } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromRaw = searchParams.get("from");
  const from =
    fromRaw && fromRaw.startsWith("/") && !fromRaw.startsWith("//")
      ? fromRaw
      : "/chat";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (hydrated && user) router.replace(from);
  }, [hydrated, user, router, from]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setPending(true);
    try {
      const r = await signup(email, password);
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
        <h1 className="mb-1 text-2xl font-bold text-[#171717]">Sign up</h1>
        <p className="mb-8 text-sm text-[#666666]">Create an account to save your chats on this device.</p>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label htmlFor="signup-email">Email</Label>
            <Input
              id="signup-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="signup-password">Password</Label>
            <Input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
            />
            <p className="mt-1 text-xs text-[#888888]">At least 8 characters.</p>
          </div>
          <div>
            <Label htmlFor="signup-confirm">Confirm password</Label>
            <Input
              id="signup-confirm"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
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
            {pending ? "Creating account…" : "Create account"}
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-[#666666]">
          Already have an account?{" "}
          <Link href={`/login?from=${encodeURIComponent(from)}`} className="text-[#F64C63] font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
