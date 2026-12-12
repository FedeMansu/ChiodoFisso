import "server-only";

// A small cache for what the site downloads from Google (the sheet's CSVs, Google Photos images).
// Deliberately not Next's cache (fetch cache, ISR): on Cloudflare that needs extra storage to be
// set up, and its behaviour there is hard to predict. Two simple levels instead:
//
// 1. the server's memory: lost whenever Cloudflare starts a new copy of the site, which on a
//    quiet site happens often;
// 2. Cloudflare's cache (the Workers Cache API, shared by everyone served by the same data
//    centre). It only works on a custom domain: on *.workers.dev, and in Node (npm run dev,
//    next start), it does not exist and only memory is used.
//
// Besides each fresh copy, a "last good" copy is kept for a week: if Google does not answer,
// the site shows that instead of an error.

interface Entry {
  value: string;
  storedAt: number;
}

const memory = new Map<string, Entry>();

/** Cloudflare's cache, when the site runs on Cloudflare Workers. */
function edge(): Cache | null {
  return (globalThis as { caches?: { default?: Cache } }).caches?.default ?? null;
}

// The Cache API wants URLs as keys; this host is never contacted
const keyUrl = (key: string, kind: "fresh" | "last") =>
  `https://cache.chiodofisso.internal/${kind}/${encodeURIComponent(key)}`;

async function edgeGet(key: string, kind: "fresh" | "last"): Promise<Entry | null> {
  try {
    const response = await edge()?.match(keyUrl(key, kind));
    if (!response) return null;
    return { value: await response.text(), storedAt: Number(response.headers.get("x-stored-at")) || Date.now() };
  } catch {
    return null;
  }
}

async function edgePut(key: string, kind: "fresh" | "last", entry: Entry, seconds: number) {
  try {
    await edge()?.put(
      keyUrl(key, kind),
      new Response(entry.value, {
        headers: { "Cache-Control": `max-age=${seconds}`, "x-stored-at": String(entry.storedAt) },
      }),
    );
  } catch {
    // the cache is only a speed-up: ignore failures
  }
}

/**
 * The value for `key`: a copy younger than `fresh` seconds if there is one, otherwise `load()`.
 * If `load()` fails, the last good copy (up to `keep` seconds old) is returned instead;
 * with no copy at all, the error is thrown.
 */
export async function cached(
  key: string,
  { fresh, keep }: { fresh: number; keep: number },
  load: () => Promise<string>,
): Promise<string> {
  const isFresh = (entry: Entry | null | undefined): entry is Entry =>
    !!entry && Date.now() - entry.storedAt < fresh * 1000;

  const inMemory = memory.get(key);
  if (isFresh(inMemory)) return inMemory.value;

  const atEdge = await edgeGet(key, "fresh");
  if (isFresh(atEdge)) {
    memory.set(key, atEdge);
    return atEdge.value;
  }

  try {
    const entry = { value: await load(), storedAt: Date.now() };
    memory.set(key, entry);
    await Promise.all([edgePut(key, "fresh", entry, fresh), edgePut(key, "last", entry, keep)]);
    return entry.value;
  } catch (error) {
    const last = inMemory ?? (await edgeGet(key, "last"));
    if (!last) throw error;
    const minutes = Math.round((Date.now() - last.storedAt) / 60000);
    console.warn(`${key}: download failed, using the copy from ${minutes} min ago (${String(error)})`);
    return last.value;
  }
}
