import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { query } from "@/lib/db";
import type { GalleryImage, Localized } from "@/types";

export const GALLERY_TAG = "gallery";

/** Uncached read, used by the API so writers see their own changes immediately. */
export async function listGalleryImages(): Promise<GalleryImage[]> {
  return query<GalleryImage>(
    `SELECT id, url, alt, position FROM gallery_images ORDER BY position, id`,
  );
}

/** Cached read for the page; refreshed via revalidateTag(GALLERY_TAG). */
export async function getGalleryImages(): Promise<GalleryImage[]> {
  "use cache";
  cacheTag(GALLERY_TAG);
  cacheLife("hours");
  return listGalleryImages();
}

export interface GalleryImageInput {
  url: string;
  alt?: Localized;
  position?: number;
}

export async function addImage(input: GalleryImageInput): Promise<GalleryImage> {
  const rows = await query<GalleryImage>(
    `INSERT INTO gallery_images (url, alt, position)
     VALUES ($1, $2, COALESCE($3::int, (SELECT COALESCE(MAX(position) + 1, 0) FROM gallery_images)))
     RETURNING id, url, alt, position`,
    [input.url, input.alt ?? { it: "" }, input.position ?? null],
  );
  return rows[0];
}

export async function deleteImage(id: number): Promise<boolean> {
  const rows = await query<{ id: number }>(
    `DELETE FROM gallery_images WHERE id = $1 RETURNING id`,
    [id],
  );
  return rows.length > 0;
}
