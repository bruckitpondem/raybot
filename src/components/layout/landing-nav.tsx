"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";

export function LandingNav() {
  const { user, hydrated, logout } = useAuth();

  return (
    <nav className="absolute left-0 right-0 top-0 z-10 flex flex-wrap items-center justify-end gap-x-3 gap-y-2 px-4 py-4 text-sm sm:gap-4 sm:px-6 sm:py-5">
      {!hydrated ? (
        <span className="text-[#999999]">…</span>
      ) : user ? (
        <>
          <span className="hidden max-w-[200px] truncate text-[#666666] sm:inline">
            {user.email}
          </span>
          <Link href="/settings" className="font-medium text-[#171717] hover:opacity-80">
            Settings
          </Link>
          <Link href="/chat" className="font-medium text-[#F64C63] hover:opacity-90">
            Chats
          </Link>
          <button
            type="button"
            onClick={() => logout()}
            className="font-medium text-[#666666] hover:text-[#171717]"
          >
            Log out
          </button>
        </>
      ) : (
        <>
          <Link href="/login" className="font-medium text-[#666666] hover:text-[#171717]">
            Log in
          </Link>
          <Link href="/signup" className="font-medium text-[#F64C63] hover:opacity-90">
            Sign up
          </Link>
        </>
      )}
    </nav>
  );
}
