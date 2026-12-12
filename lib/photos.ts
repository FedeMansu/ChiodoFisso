import "server-only";

// Photos in the sheet may be Google Photos share links, which open a page rather than the image.
// For those, the page is read once to find the image's own address (lh3.googleusercontent.com),
// which Google serves at any size. Google documents no way to do this: if it changes its pages,
// the photo is simply left out (the card shows its coloured background) and a warning is logged.

const GOOGLE_PHOTOS = /^https:\/\/(photos\.google\.com|photos\.app\.goo\.gl)\//;

/** Results kept in memory: found images for 6 hours, failures for 10 minutes (then retried). */
const found = new Map<string, { image: string | null; until: number }>();
const HOURS_6 = 6 * 60 * 60 * 1000;
const MINUTES_10 = 10 * 60 * 1000;

/**
 * The photo to show for a link from the sheet: other links and /public paths unchanged,
 * a Google Photos link as its image `width` pixels wide (null if it cannot be found).
 */
export async function photo(link: string | null, width: number): Promise<string | null> {
  if (!link || !GOOGLE_PHOTOS.test(link)) return link;

  const key = `${link} ${width}`;
  const cached = found.get(key);
  if (cached && cached.until > Date.now()) return cached.image;

  let image: string | null = null;
  try {
    const response = await fetch(link, {
      redirect: "follow",
      signal: AbortSignal.timeout(5000),
      next: { revalidate: HOURS_6 / 1000 },
    });
    if (response.ok) {
      const base = imageIn(await response.text(), response.url || link);
      image = base ? `${base}=w${width}` : null;
    }
  } catch {
    // network error or timeout: treated as not found
  }
  if (!image) console.warn(`No image found for the Google Photos link ${link}`);

  found.set(key, { image, until: Date.now() + (image ? HOURS_6 : MINUTES_10) });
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
