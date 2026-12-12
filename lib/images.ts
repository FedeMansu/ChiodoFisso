// Plain module: used by server components rendering photos from the sheet.

/** Hosts whose photos go through Next's image optimizer (listed in images.remotePatterns). */
const OPTIMIZED_HOSTS = ["https://lh3.googleusercontent.com/"];

/**
 * Whether next/image should resize a photo from the sheet: files in /public and Google Photos
 * images, which the server fetches once and caches (Google often refuses images loaded straight
 * from visitors' browsers). Any other link is shown as it is.
 */
export function optimizable(src: string) {
  return src.startsWith("/") || OPTIMIZED_HOSTS.some((host) => src.startsWith(host));
}
