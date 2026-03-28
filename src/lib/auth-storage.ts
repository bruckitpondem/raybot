export type SessionUser = {
  id: string;
  email: string;
};

export type UserSettings = {
  displayName: string;
};

type AccountRecord = {
  id: string;
  salt: string;
  hash: string;
};

type AccountsStore = {
  accounts: Record<string, AccountRecord>;
};

const ACCOUNTS_KEY = "raybot-accounts-v1";
const SESSION_KEY = "raybot-session-v1";

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function hexFromBuffer(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function hexFromBytes(u8: Uint8Array) {
  return Array.from(u8)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function hexToBytes(hexStr: string) {
  const pairs = hexStr.match(/.{1,2}/g);
  if (!pairs) return new Uint8Array();
  return new Uint8Array(pairs.map((b) => parseInt(b, 16)));
}

async function deriveHash(password: string, salt: Uint8Array) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: salt as globalThis.BufferSource,
      iterations: 100_000,
      hash: "SHA-256",
    },
    keyMaterial,
    256,
  );
  return hexFromBuffer(bits);
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await deriveHash(password, salt);
  return { salt: hexFromBytes(salt), hash };
}

export async function verifyPassword(
  password: string,
  saltHex: string,
  expectedHash: string,
) {
  const salt = hexToBytes(saltHex);
  const hash = await deriveHash(password, salt);
  return hash === expectedHash;
}

function readStore(): AccountsStore {
  if (typeof window === "undefined") return { accounts: {} };
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return { accounts: {} };
    const p = JSON.parse(raw) as AccountsStore;
    return p?.accounts ? p : { accounts: {} };
  } catch {
    return { accounts: {} };
  }
}

function writeStore(store: AccountsStore) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(store));
}

export function getSession(): SessionUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as SessionUser;
    if (p?.id && p?.email) return { id: p.id, email: p.email };
    return null;
  } catch {
    return null;
  }
}

export function setSession(user: SessionUser | null) {
  if (!user) localStorage.removeItem(SESSION_KEY);
  else localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export async function registerAccount(email: string, password: string) {
  const key = normalizeEmail(email);
  if (!key.includes("@")) {
    return { ok: false as const, error: "Enter a valid email." };
  }
  if (password.length < 8) {
    return { ok: false as const, error: "Password must be at least 8 characters." };
  }
  const store = readStore();
  if (store.accounts[key]) {
    return { ok: false as const, error: "An account with this email already exists." };
  }
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const { salt, hash } = await hashPassword(password);
  store.accounts[key] = { id, salt, hash };
  writeStore(store);
  const user = { id, email: key };
  setSession(user);
  return { ok: true as const, user };
}

export async function loginAccount(email: string, password: string) {
  const key = normalizeEmail(email);
  const store = readStore();
  const acc = store.accounts[key];
  if (!acc) {
    return { ok: false as const, error: "Email or password is incorrect." };
  }
  const valid = await verifyPassword(password, acc.salt, acc.hash);
  if (!valid) {
    return { ok: false as const, error: "Email or password is incorrect." };
  }
  const user = { id: acc.id, email: key };
  setSession(user);
  return { ok: true as const, user };
}

export function logoutAccount() {
  setSession(null);
}

export function deleteAccount(userId: string, email: string) {
  const key = normalizeEmail(email);
  const store = readStore();
  const acc = store.accounts[key];
  if (acc && acc.id === userId) {
    delete store.accounts[key];
    writeStore(store);
  }
  setSession(null);
  localStorage.removeItem(settingsKey(userId));
  localStorage.removeItem(sessionsKey(userId));
}

export function settingsKey(userId: string) {
  return `raybot-settings-${userId}`;
}

export function sessionsKey(userId: string) {
  return `raybot-sessions-${userId}`;
}

export function loadSettings(userId: string): UserSettings {
  if (typeof window === "undefined") return { displayName: "" };
  try {
    const raw = localStorage.getItem(settingsKey(userId));
    if (!raw) return { displayName: "" };
    const p = JSON.parse(raw) as UserSettings;
    return { displayName: typeof p.displayName === "string" ? p.displayName : "" };
  } catch {
    return { displayName: "" };
  }
}

export function saveSettings(userId: string, settings: UserSettings) {
  localStorage.setItem(settingsKey(userId), JSON.stringify(settings));
}

export function clearChatSessions(userId: string) {
  localStorage.removeItem(sessionsKey(userId));
}
