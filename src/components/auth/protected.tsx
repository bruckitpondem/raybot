"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/contexts/auth-context";

export function Protected({ children }: { children: React.ReactNode }) {
  const { user, hydrated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!hydrated || user) return;
    const returnTo = pathname && pathname.length > 0 ? pathname : "/chat";
    router.replace(`/login?from=${encodeURIComponent(returnTo)}`);
  }, [user, hydrated, router, pathname]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-[#666666]">
        Loading…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-white px-6 text-center text-sm text-[#666666]">
        <p>Redirecting to sign in…</p>
        <Link href="/login" className="text-[#F64C63] hover:underline">
          Go to login
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
