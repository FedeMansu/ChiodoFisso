import "server-only";
import { cached } from "@/lib/cache";

// Photos in the sheet may be Google Photos share links, which open a page rather than the image.
// For those, the page is read once to find the image's own address (lh3.googleusercontent.com),
// which Google serves at any size. Google documents no way to do this: if it changes its pages,
// the photo is simply left out (the card shows its coloured background) and a warning is logged.

const GOOGLE_PHOTOS = /^https:\/\/(photos\.google\.com|photos\.app\.goo\.gl)\//;

/** Links whose image could not be found, retried after 10 minutes (each try downloads ~1 MB). */
const failed = new Map<string, number>();
const MINUTES_10 = 10 * 60 * 1000;

/**
 * The photo to show for a link from the sheet: other links and /public paths unchanged,
 * a Google Photos link as its image `width` pixels wide (null if it cannot be found).
 * A found image is reused for 6 hours, and its last good address kept for 30 days (lib/cache.ts).
 */
export async function photo(link: string | null, width: number): Promise<string | null> {
  if (!link || !GOOGLE_PHOTOS.test(link)) return link;
  if ((failed.get(link) ?? 0) > Date.now()) return null;

  try {
    const base = await cached(`photo ${link}`, { fresh: 6 * 60 * 60, keep: 30 * 24 * 60 * 60 }, () => find(link));
    return `${base}=w${width}`;
  } catch (error) {
    console.warn(`No image found for the Google Photos link ${link} (${String(error)})`);
    failed.set(link, Date.now() + MINUTES_10);
    return null;
  }
}

/** Downloads a Google Photos page and returns its image's address. */
async function find(link: string): Promise<string> {
  const response = await fetch(link, { redirect: "follow", signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const image = imageIn(await response.text(), response.url || link);
  if (!image) throw new Error("no image in the page");
  return image;
}

/** The image address in a Google Photos page, without its size suffix. */
function imageIn(html: string, pageUrl: string): string | null {
  const IMAGE = String.raw`(https://lh3\.googleusercontent\.com/[\w/-]+)`;
  // A single photo (…/photo/<id>): the image listed under that id
  const id = /\/photo\/([\w-]+)/.exec(pageUrl)?.[1];
  if (id) {
    const match =
      new RegExp(String.raw`\["${id}",\["${IMAGE}`).exec(html) ??
      new RegExp(String.raw`data-media-key="${id}" data-url="${IMAGE}`).exec(html);
    if (match) return match[1];
  }
  // An album: its cover, if the page has one
  return new RegExp(String.raw`<meta property="og:image" content="${IMAGE}`).exec(html)?.[1] ?? null;
}
