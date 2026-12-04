import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

let clientInstance: SupabaseClient | null = null;

/**
 * In-memory fallback map when both localStorage and cookies are restricted
 * (e.g. strict iOS Private Browsing / embedded WebViews).
 */
const memoryStorage = new Map<string, string>();

const COOKIE_CHUNK_SIZE = 3000;
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365; // 1 year
const COOKIE_PREFIX = "sm_auth_";

function cookieKeyBase(key: string): string {
  // Compact deterministic cookie-safe prefix so keys stay short on iOS Safari
  const safe = key.replace(/[^a-zA-Z0-9_-]/g, "_").slice(-32);
  return `${COOKIE_PREFIX}${safe}`;
}

function writeCookie(name: string, value: string, maxAgeSeconds: number): void {
  if (typeof document === "undefined") return;
  try {
    const isHttps =
      typeof window !== "undefined" && window.location.protocol === "https:";
    const secureFlag = isHttps ? "; Secure" : "";
    document.cookie = `${name}=${value}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secureFlag}`;
  } catch {
    // Ignore cookie write restrictions gracefully
  }
}

function readAllCookies(): Record<string, string> {
  const result: Record<string, string> = {};
  if (typeof document === "undefined" || !document.cookie) return result;
  const parts = document.cookie.split(";");
  for (const part of parts) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    if (k) result[k] = v;
  }
  return result;
}

function writeChunkedCookie(key: string, rawValue: string): void {
  const base = cookieKeyBase(key);
  const encoded = encodeURIComponent(rawValue);
  const totalChunks = Math.max(1, Math.ceil(encoded.length / COOKIE_CHUNK_SIZE));

  writeCookie(`${base}__n`, String(totalChunks), COOKIE_MAX_AGE_SECONDS);
  for (let i = 0; i < totalChunks; i++) {
    const chunk = encoded.slice(i * COOKIE_CHUNK_SIZE, (i + 1) * COOKIE_CHUNK_SIZE);
    writeCookie(`${base}__${i}`, chunk, COOKIE_MAX_AGE_SECONDS);
  }
  // Clean up any leftover higher chunk indices from a previously larger token
  for (let i = totalChunks; i < totalChunks + 4; i++) {
    writeCookie(`${base}__${i}`, "", 0);
  }
}

function readChunkedCookie(key: string): string | null {
  const cookies = readAllCookies();
  const base = cookieKeyBase(key);
  const countStr = cookies[`${base}__n`];
  if (!countStr) return null;

  const count = parseInt(countStr, 10);
  if (!Number.isFinite(count) || count <= 0 || count > 20) return null;

  let encoded = "";
  for (let i = 0; i < count; i++) {
    const piece = cookies[`${base}__${i}`];
    if (typeof piece !== "string") return null;
    encoded += piece;
  }

  try {
    return decodeURIComponent(encoded);
  } catch {
    return null;
  }
}

function removeChunkedCookie(key: string): void {
  const cookies = readAllCookies();
  const base = cookieKeyBase(key);
  const count = parseInt(cookies[`${base}__n`] || "8", 10) || 8;
  writeCookie(`${base}__n`, "", 0);
  for (let i = 0; i < Math.min(count + 2, 20); i++) {
    writeCookie(`${base}__${i}`, "", 0);
  }
}

/**
 * iOS Safari / PWA Resilient Storage Adapter:
 * - Writes to localStorage AND mirrors into chunked first-party cookies (SameSite=Lax, 1 year)
 * - If iOS evicts localStorage (ITP / background kill / Home Screen launch), automatically
 *   recovers the session seamlessly from the first-party cookie mirror and re-hydrates localStorage!
 */
const iosResilientStorage = {
  getItem(key: string): string | null {
    if (typeof window === "undefined") return null;

    // 1. Try localStorage first
    try {
      const fromLs = window.localStorage.getItem(key);
      if (fromLs) {
        memoryStorage.set(key, fromLs);
        // Ensure existing logged-in users immediately get mirrored into first-party cookies too
        if (!readChunkedCookie(key)) {
          writeChunkedCookie(key, fromLs);
        }
        return fromLs;
      }
    } catch {
      // localStorage blocked (e.g. strict private browsing)
    }

    // 2. Recover seamlessly from chunked first-party cookie mirror (saves iPhone sessions!)
    const fromCookie = readChunkedCookie(key);
    if (fromCookie) {
      memoryStorage.set(key, fromCookie);
      try {
        window.localStorage.setItem(key, fromCookie);
      } catch {}
      return fromCookie;
    }

    // 3. Fallback to in-memory copy
    return memoryStorage.get(key) ?? null;
  },

  setItem(key: string, value: string): void {
    if (typeof window === "undefined") return;
    memoryStorage.set(key, value);
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore QuotaExceededError / SecurityError in Safari private mode
    }
    writeChunkedCookie(key, value);
  },

  removeItem(key: string): void {
    if (typeof window === "undefined") return;
    memoryStorage.delete(key);
    try {
      window.localStorage.removeItem(key);
    } catch {}
    removeChunkedCookie(key);
  },
};

/**
 * Safe in-process sequential lock replacing `navigator.locks` on iOS Safari.
 * Prevents the well-known iOS WebKit Web Locks deadlock/abort when resuming
 * backgrounded Safari tabs or restoring from bfcache (`pageshow`).
 */
const lockChains = new Map<string, Promise<unknown>>();

async function iosSafeLock<R>(
  name: string,
  _acquireTimeout: number,
  fn: () => Promise<R>
): Promise<R> {
  const prev = lockChains.get(name) ?? Promise.resolve();
  let release!: () => void;
  const next = new Promise<void>((resolve) => {
    release = resolve;
  });
  const chained = prev.catch(() => undefined).then(() => next);
  lockChains.set(name, chained);

  await prev.catch(() => undefined);
  try {
    return await fn();
  } finally {
    release();
    if (lockChains.get(name) === chained) {
      lockChains.delete(name);
    }
  }
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    supabaseUrl &&
      supabaseAnonKey &&
      supabaseUrl.startsWith("https://") &&
      supabaseAnonKey.length > 20
  );
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }

  if (!clientInstance) {
    clientInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: typeof window !== "undefined" ? iosResilientStorage : undefined,
        lock: iosSafeLock,
      },
    });
  }

  return clientInstance;
}
