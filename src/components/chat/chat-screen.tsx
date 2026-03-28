"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { loadSettings, sessionsKey } from "@/lib/auth-storage";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  at: number;
};

export type ChatSession = {
  id: string;
  title: string;
  updatedAt: number;
  messages: ChatMessage[];
};

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadSessionsForUser(userId: string): ChatSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(sessionsKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ChatSession[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveSessionsForUser(userId: string, sessions: ChatSession[]) {
  localStorage.setItem(sessionsKey(userId), JSON.stringify(sessions));
}

function titleFromFirstUserMessage(messages: ChatMessage[]): string {
  const first = messages.find((m) => m.role === "user");
  if (!first) return "New chat";
  const t = first.content.trim().replace(/\s+/g, " ");
  return t.length > 40 ? `${t.slice(0, 37)}…` : t;
}

function oneEphemeralSession(): ChatSession[] {
  const id = uid();
  return [
    {
      id,
      title: "New chat",
      updatedAt: Date.now(),
      messages: [],
    },
  ];
}

function ChatsListIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
    </svg>
  );
}

export function ChatScreen() {
  const { user, hydrated: authHydrated } = useAuth();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [greetingName, setGreetingName] = useState("");
  const [mobileChatsOpen, setMobileChatsOpen] = useState(false);

  useEffect(() => {
    if (!authHydrated) return;
    if (user) {
      const list = loadSessionsForUser(user.id);
      setSessions(list);
      setActiveId((current) => {
        if (current && list.some((s) => s.id === current)) return current;
        return list[0]?.id ?? null;
      });
      setGreetingName(loadSettings(user.id).displayName);
    } else {
      setGreetingName("");
      const initial = oneEphemeralSession();
      setSessions(initial);
      setActiveId(initial[0]?.id ?? null);
    }
  }, [user, authHydrated]);

  useEffect(() => {
    function onResize() {
      if (typeof window !== "undefined" && window.innerWidth >= 768) {
        setMobileChatsOpen(false);
      }
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (!mobileChatsOpen) return;
    if (typeof window !== "undefined" && window.innerWidth >= 768) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileChatsOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileChatsOpen]);

  const active = useMemo(
    () => sessions.find((s) => s.id === activeId) ?? null,
    [sessions, activeId],
  );

  const persist = useCallback(
    (next: ChatSession[]) => {
      setSessions(next);
      if (user) saveSessionsForUser(user.id, next);
    },
    [user],
  );

  const newSession = useCallback(() => {
    const s: ChatSession = {
      id: uid(),
      title: "New chat",
      updatedAt: Date.now(),
      messages: [],
    };
    persist([s, ...sessions]);
    setActiveId(s.id);
    setMobileChatsOpen(false);
  }, [sessions, persist]);

  const selectSession = useCallback((id: string) => {
    setActiveId(id);
    setMobileChatsOpen(false);
  }, []);

  const send = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (!active || sending) return;
      const text = input.trim();
      if (!text) return;

      const userMsg: ChatMessage = {
        id: uid(),
        role: "user",
        content: text,
        at: Date.now(),
      };
      setInput("");
      setSending(true);

      const nextMessages = [...active.messages, userMsg];
      const updated: ChatSession = {
        ...active,
        messages: nextMessages,
        title: titleFromFirstUserMessage(nextMessages),
        updatedAt: Date.now(),
      };
      const withoutActive = sessions.filter((s) => s.id !== active.id);
      persist([updated, ...withoutActive]);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text }),
        });
        const data = (await res.json()) as { reply?: string; error?: string };
        const replyText =
          typeof data.reply === "string"
            ? data.reply
            : "Something went wrong. Please try again.";

        const assistantMsg: ChatMessage = {
          id: uid(),
          role: "assistant",
          content: replyText,
          at: Date.now(),
        };

        setSessions((prev) => {
          const cur = prev.find((s) => s.id === active.id);
          if (!cur) return prev;
          const withAssistant: ChatSession = {
            ...cur,
            messages: [...cur.messages, assistantMsg],
            updatedAt: Date.now(),
          };
          const rest = prev.filter((s) => s.id !== active.id);
          const ordered = [withAssistant, ...rest];
          if (user) saveSessionsForUser(user.id, ordered);
          return ordered;
        });
      } finally {
        setSending(false);
      }
    },
    [user, active, input, sending, sessions, persist],
  );

  if (!authHydrated) {
    return (
      <div className="flex min-h-[100dvh] w-full min-w-0 items-center justify-center bg-white text-[#666666]">
        Loading…
      </div>
    );
  }

  const mainTitle =
    active && (active.title !== "New chat" || active.messages.length > 0)
      ? active.title
      : active
        ? "New chat"
        : "";

  const sessionList = (
    <>
      {sessions.length === 0 ? (
        <p className="px-2 py-3 text-sm text-[#666666]">No sessions yet.</p>
      ) : (
        sessions.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => selectSession(s.id)}
            className={`rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
              s.id === activeId
                ? "bg-black/[0.06] font-medium text-[#171717]"
                : "text-[#666666] hover:bg-black/[0.04]"
            }`}
          >
            {s.title}
          </button>
        ))
      )}
    </>
  );

  const sessionsPanel = (
    <>
      <div className="flex h-12 shrink-0 items-center border-b border-black/[0.06] px-3">
        <span className="text-xs font-medium uppercase tracking-wide text-[#888888]">
          Chats
        </span>
      </div>
      <nav className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-2">
        {sessionList}
      </nav>
    </>
  );

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full min-w-0 max-w-[min(100%,var(--app-max-width-sm,480px))] flex-col bg-white font-sans text-[#171717] md:max-w-[var(--app-max-width,1400px)] md:h-[100dvh] md:min-h-0 md:overflow-hidden">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-black/[0.06] px-3 py-2.5 sm:px-4">
        <Link
          href="/"
          className="shrink-0 text-sm font-semibold text-[#171717] hover:opacity-80"
        >
          RayBot
        </Link>
        {user ? (
          <div className="flex min-w-0 items-center justify-end gap-2 sm:gap-3">
            <span className="hidden max-w-[min(100%,200px)] truncate text-xs text-[#888888] sm:inline">
              {greetingName ? greetingName : user.email}
            </span>
            <Link
              href="/settings"
              className="shrink-0 text-xs font-medium text-[#F64C63] hover:underline"
            >
              Settings
            </Link>
          </div>
        ) : (
          <span className="shrink-0 text-right text-xs font-medium">
            <Link href="/login?from=%2Fchat" className="text-[#F64C63] hover:underline">
              Log in
            </Link>
            <span className="mx-1.5 text-[#cccccc]">·</span>
            <Link href="/signup?from=%2Fchat" className="text-[#F64C63] hover:underline">
              Sign up
            </Link>
          </span>
        )}
      </header>

      {mobileChatsOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
          aria-label="Close chats"
          onClick={() => setMobileChatsOpen(false)}
        />
      ) : null}

      <div
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(100%,280px)] min-w-0 flex-col bg-white shadow-xl transition-transform duration-200 ease-out md:hidden ${
          mobileChatsOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-black/[0.06] px-3">
          <span className="text-xs font-medium uppercase tracking-wide text-[#888888]">
            Chats
          </span>
          <button
            type="button"
            className="rounded-lg p-1.5 text-[#666666] hover:bg-black/[0.06]"
            aria-label="Close"
            onClick={() => setMobileChatsOpen(false)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <nav className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-2">
          {sessionList}
        </nav>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[1fr] md:grid-cols-[minmax(220px,280px)_1fr] md:overflow-hidden">
        <aside className="hidden min-h-0 min-w-0 flex-col overflow-hidden border-black/[0.06] md:flex md:border-r">
          {sessionsPanel}
        </aside>

        <main className="flex min-h-0 min-w-0 flex-col overflow-hidden md:min-h-0">
          {!active ? (
            <>
              <div className="flex h-12 shrink-0 items-center gap-2 border-b border-black/[0.06] px-3 sm:px-4 md:hidden">
                <button
                  type="button"
                  className="shrink-0 rounded-lg p-2 text-[#444444] hover:bg-black/[0.06]"
                  aria-label="Open chats"
                  aria-expanded={mobileChatsOpen}
                  onClick={() => setMobileChatsOpen(true)}
                >
                  <ChatsListIcon />
                </button>
                <span className="text-sm font-semibold text-[#171717]">Chats</span>
              </div>
              <div className="flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-4 px-4 py-8 sm:px-8">
                <p className="text-center text-[#666666]">Start a new session to chat.</p>
                <Button variant="primary" onClick={newSession}>
                  New chat
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="flex h-12 shrink-0 items-center gap-2 border-b border-black/[0.06] px-3 sm:px-4">
                <button
                  type="button"
                  className="shrink-0 rounded-lg p-2 text-[#444444] hover:bg-black/[0.06] md:hidden"
                  aria-label="Open chats"
                  aria-expanded={mobileChatsOpen}
                  onClick={() => setMobileChatsOpen(true)}
                >
                  <ChatsListIcon />
                </button>
                <h1 className="min-w-0 flex-1 truncate text-sm font-semibold text-[#171717]">
                  {mainTitle}
                </h1>
              </div>
              <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overflow-x-hidden px-3 py-4 sm:px-4 sm:py-6">
                  {active.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex min-w-0 ${m.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`w-fit max-w-[min(100%,520px)] min-w-0 break-words rounded-2xl px-3 py-2.5 text-[15px] leading-relaxed sm:px-4 ${
                          m.role === "user"
                            ? "bg-[#F64C63] text-white"
                            : "bg-black/[0.05] text-[#333333]"
                        }`}
                      >
                        {m.content}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="shrink-0 border-t border-black/[0.06]">
                  <form onSubmit={send} className="p-3 sm:p-4">
                    <div className="mx-auto flex w-full min-w-0 max-w-[min(100%,var(--chat-main-max-width,48rem))] gap-2">
                      <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Write a message…"
                        className="min-w-0 flex-1 rounded-[10px] border border-black/[0.1] bg-white px-4 py-3 text-[15px] text-[#171717] outline-none placeholder:text-[#999999] focus:border-[#F64C63]/50"
                        disabled={sending}
                        autoComplete="off"
                      />
                      <Button
                        type="submit"
                        variant="primary"
                        className="shrink-0 !px-6"
                        disabled={sending || !input.trim()}
                      >
                        {sending ? "…" : "Send"}
                      </Button>
                    </div>
                  </form>
                  <div className="space-y-1.5 px-3 pb-3 text-center text-[10px] leading-snug text-[#999999] sm:px-4 sm:text-[11px]">
                    <p>Not a substitute for professional care—just a calm space to reflect.</p>
                    {!user ? (
                      <p className="text-[#888888]">
                        Not logged in: chats disappear if you refresh or close this page.{" "}
                        <Link href="/signup?from=%2Fchat" className="font-medium text-[#F64C63] hover:underline">
                          Create an account
                        </Link>{" "}
                        to save history on this device.
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
