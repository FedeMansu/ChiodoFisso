import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { PoolClient } from "pg";
import { getPool, query } from "@/lib/db";
import type { Localized, Post } from "@/types";

export const POSTS_TAG = "posts";

interface PostRow {
  id: number;
  slug: string;
  title: Localized;
  excerpt: Localized;
  body: Localized;
  cover_url: string | null;
  published_at: Date;
  images: Post["images"];
}

const SELECT_POSTS = `
  SELECT p.id, p.slug, p.title, p.excerpt, p.body, p.cover_url, p.published_at,
         COALESCE(
           (SELECT json_agg(json_build_object('id', i.id, 'url', i.url, 'alt', i.alt, 'position', i.position)
                            ORDER BY i.position, i.id)
              FROM post_images i WHERE i.post_id = p.id),
           '[]'::json
         ) AS images
    FROM posts p
`;

function toPost(row: PostRow): Post {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    body: row.body,
    coverUrl: row.cover_url,
    publishedAt: row.published_at.toISOString(),
    images: row.images,
  };
}

/** Published posts with their photos, newest first. Uncached: used by the API. */
export async function listPosts(): Promise<Post[]> {
  const rows = await query<PostRow>(
    `${SELECT_POSTS} WHERE p.published_at <= now() ORDER BY p.published_at DESC, p.id DESC`,
  );
  return rows.map(toPost);
}

/** Cached read for the page; refreshed via revalidateTag(POSTS_TAG). */
export async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheTag(POSTS_TAG);
  cacheLife("hours");
  return listPosts();
}

/** Any post by id, including scheduled ones (used by the API). */
export async function getPostById(id: number): Promise<Post | null> {
  const rows = await query<PostRow>(`${SELECT_POSTS} WHERE p.id = $1`, [id]);
  return rows[0] ? toPost(rows[0]) : null;
}

export interface PostImageInput {
  url: string;
  alt?: Localized;
}

export interface PostInput {
  slug: string;
  title: Localized;
  excerpt?: Localized;
  body: Localized;
  coverUrl?: string | null;
  publishedAt?: string;
  images?: PostImageInput[];
}

/** Inserts all photos in one statement; `position` follows the array order. */
async function insertImages(client: PoolClient, postId: number, images: PostImageInput[]) {
  if (images.length === 0) return;
  await client.query(
    `INSERT INTO post_images (post_id, url, alt, position)
     SELECT $1, image->>'url', COALESCE(image->'alt', '{"it": ""}'::jsonb), (n - 1)::int
       FROM jsonb_array_elements($2::jsonb) WITH ORDINALITY AS t(image, n)`,
    [postId, JSON.stringify(images)],
  );
}

async function inTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function createPost(input: PostInput): Promise<Post> {
  const id = await inTransaction(async (client) => {
    const { rows } = await client.query<{ id: number }>(
      `INSERT INTO posts (slug, title, excerpt, body, cover_url, published_at)
       VALUES ($1, $2, $3, $4, $5, COALESCE($6::timestamptz, now()))
       RETURNING id`,
      [
        input.slug,
        input.title,
        input.excerpt ?? { it: "" },
        input.body,
        input.coverUrl ?? null,
        input.publishedAt ?? null,
      ],
    );
    await insertImages(client, rows[0].id, input.images ?? []);
    return rows[0].id;
  });
  return (await getPostById(id))!;
}

const UPDATABLE_COLUMNS = {
  slug: "slug",
  title: "title",
  excerpt: "excerpt",
  body: "body",
  coverUrl: "cover_url",
  publishedAt: "published_at",
} as const satisfies Partial<Record<keyof PostInput, string>>;

/** Updates the given fields. If `images` is present it replaces all photos. */
export async function updatePost(id: number, input: Partial<PostInput>): Promise<Post | null> {
  const entries = (Object.keys(UPDATABLE_COLUMNS) as (keyof typeof UPDATABLE_COLUMNS)[])
    .filter((key) => input[key] !== undefined)
    .map((key) => [UPDATABLE_COLUMNS[key], input[key]] as const);

  const found = await inTransaction(async (client) => {
    const sets = entries.map(([column], i) => `${column} = $${i + 2}`);
    const { rowCount } = await client.query(
      `UPDATE posts SET ${[...sets, "updated_at = now()"].join(", ")} WHERE id = $1`,
      [id, ...entries.map(([, value]) => value)],
    );
    if (!rowCount) return false;
    if (input.images) {
      await client.query(`DELETE FROM post_images WHERE post_id = $1`, [id]);
      await insertImages(client, id, input.images);
    }
    return true;
  });
  return found ? getPostById(id) : null;
}

export async function deletePost(id: number): Promise<boolean> {
  const rows = await query<{ id: number }>(`DELETE FROM posts WHERE id = $1 RETURNING id`, [id]);
  return rows.length > 0;
}
