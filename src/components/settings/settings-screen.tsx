"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/auth-context";
import {
  clearChatSessions,
  deleteAccount,
  loadSettings,
  saveSettings,
} from "@/lib/auth-storage";

export function SettingsScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!user) return;
    const id = user.id;
    queueMicrotask(() => {
      setDisplayName(loadSettings(id).displayName);
      setHydrated(true);
    });
  }, [user]);

  const onSave = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      if (!user) return;
      saveSettings(user.id, { displayName: displayName.trim() });
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2000);
    },
    [user, displayName],
  );

  const onClearChats = useCallback(() => {
    if (!user) return;
    if (!window.confirm("Delete all chat sessions on this device for this account?")) return;
    clearChatSessions(user.id);
  }, [user]);

  const onDeleteAccount = useCallback(() => {
    if (!user) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    deleteAccount(user.id, user.email);
    window.location.href = "/";
  }, [user, confirmDelete]);

  if (!user) return null;

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-[#666666]">
        Loading…
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] w-full min-w-0 bg-white px-4 py-10 sm:px-6 sm:py-12">
      <div className="mx-auto w-full min-w-0 max-w-[min(100%,28rem)]">
        <div className="mb-10 flex items-center justify-between gap-4">
          <Link href="/chat" className="text-sm font-semibold text-[#171717] hover:opacity-80">
            ← Chats
          </Link>
          <Link href="/" className="text-sm text-[#666666] hover:text-[#171717]">
            Home
          </Link>
        </div>

        <h1 className="mb-2 text-2xl font-bold text-[#171717]">Settings</h1>
        <p className="mb-10 text-sm text-[#666666]">Account and preferences on this device.</p>

        <form onSubmit={onSave} className="mb-10 space-y-4">
          <div>
            <Label htmlFor="settings-email">Email</Label>
            <Input id="settings-email" type="email" value={user.email} readOnly disabled className="bg-black/[0.03]" />
          </div>
          <div>
            <Label htmlFor="settings-name">Display name</Label>
            <Input
              id="settings-name"
              type="text"
              autoComplete="nickname"
              placeholder="Optional"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={80}
            />
            <p className="mt-1 text-xs text-[#888888]">Shown only in the app UI where we use it later; not a public profile.</p>
          </div>
          <div className="flex items-center gap-3">
            <Button type="submit" variant="primary">
              Save
            </Button>
            {saved ? <span className="text-sm text-[#666666]">Saved.</span> : null}
          </div>
        </form>

        <section className="border-t border-black/[0.08] pt-10">
          <h2 className="mb-4 text-sm font-semibold text-[#171717]">Data on this device</h2>
          <Button type="button" variant="ghost" className="mb-6 !px-0 !py-2 underline" onClick={onClearChats}>
            Clear all chat sessions
          </Button>
        </section>

        <section className="border-t border-black/[0.08] pt-10">
          <h2 className="mb-4 text-sm font-semibold text-[#171717]">Account</h2>
          <Button
            type="button"
            variant="ghost"
            className="mb-4 !px-0 !py-2"
            onClick={() => {
              logout();
              router.replace("/");
            }}
          >
            Log out
          </Button>
          <div className="rounded-[10px] border border-black/[0.08] bg-black/[0.02] p-4">
            <p className="mb-3 text-sm text-[#666666]">
              Delete your account and remove stored data for this app in this browser.
            </p>
            <Button
              type="button"
              variant="primary"
              className="!bg-[#333333] hover:opacity-95"
              onClick={onDeleteAccount}
            >
              {confirmDelete ? "Click again to confirm delete" : "Delete account"}
            </Button>
            {confirmDelete ? (
              <button
                type="button"
                className="ml-3 text-sm text-[#666666] underline"
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </button>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
