import "server-only";
import { locales, type Localized } from "@/lib/i18n";
import type { GalleryImageInput } from "@/lib/gallery";
import type { PostImageInput, PostInput } from "@/lib/posts";

/** Thrown for invalid request bodies; API routes turn it into a 400. */
export class ValidationError extends Error {}

type Json = Record<string, unknown>;

function isObject(value: unknown): value is Json {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function localized(value: unknown, field: string, { required = true } = {}): Localized {
  if (!isObject(value)) throw new ValidationError(`${field} must be an object like {"it": "...", "de": "...", "en": "..."}`);
  for (const key of Object.keys(value)) {
    if (!(locales as readonly string[]).includes(key)) {
      throw new ValidationError(`${field}.${key} is not a supported language (${locales.join(", ")})`);
    }
    if (typeof value[key] !== "string") throw new ValidationError(`${field}.${key} must be a string`);
  }
  if (required && !(typeof value.it === "string" && value.it.trim())) {
    throw new ValidationError(`${field}.it is required`);
  }
  return { it: "", ...value } as Localized;
}

function imageUrl(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim()) throw new ValidationError(`${field} must be a URL`);
  if (value.startsWith("/") && !value.startsWith("//")) return value; // file in /public
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return value;
  } catch {}
  throw new ValidationError(`${field} must be an http(s) URL or a path starting with /`);
}

function optionalDate(value: unknown, field: string): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string" || Number.isNaN(Date.parse(value))) {
    throw new ValidationError(`${field} must be an ISO date string`);
  }
  return value;
}

function slug(value: unknown): string {
  if (typeof value !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
    throw new ValidationError("slug must be lowercase letters, digits and dashes (e.g. new-problems-2026)");
  }
  return value;
}

function postImages(value: unknown): PostImageInput[] {
  if (!Array.isArray(value)) throw new ValidationError("images must be an array");
  return value.map((image, i) => {
    if (!isObject(image)) throw new ValidationError(`images[${i}] must be an object`);
    return {
      url: imageUrl(image.url, `images[${i}].url`),
      alt: image.alt === undefined ? undefined : localized(image.alt, `images[${i}].alt`, { required: false }),
    };
  });
}

export async function readJson(request: Request): Promise<Json> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ValidationError("Request body must be valid JSON");
  }
  if (!isObject(body)) throw new ValidationError("Request body must be a JSON object");
  return body;
}

/** Validates a full post (POST) or, with `partial`, only the fields present (PUT). */
export function parsePostInput(body: Json, partial: true): Partial<PostInput>;
export function parsePostInput(body: Json, partial?: false): PostInput;
export function parsePostInput(body: Json, partial = false): Partial<PostInput> {
  const has = (key: string) => body[key] !== undefined;
  if (!partial) {
    for (const key of ["slug", "title", "body"]) {
      if (!has(key)) throw new ValidationError(`${key} is required`);
    }
  }
  const input: Partial<PostInput> = {};
  if (has("slug")) input.slug = slug(body.slug);
  if (has("title")) input.title = localized(body.title, "title");
  if (has("excerpt")) input.excerpt = localized(body.excerpt, "excerpt", { required: false });
  if (has("body")) input.body = localized(body.body, "body");
  if (has("coverUrl")) input.coverUrl = body.coverUrl === null ? null : imageUrl(body.coverUrl, "coverUrl");
  if (has("publishedAt")) input.publishedAt = optionalDate(body.publishedAt, "publishedAt");
  if (has("images")) input.images = postImages(body.images);
  return input;
}

export function parseGalleryInput(body: Json): GalleryImageInput {
  const position = body.position;
  if (position !== undefined && !Number.isInteger(position)) {
    throw new ValidationError("position must be an integer");
  }
  return {
    url: imageUrl(body.url, "url"),
    alt: body.alt === undefined ? undefined : localized(body.alt, "alt", { required: false }),
    position: position as number | undefined,
  };
}

/** Parses a positive integer route id, or returns null. */
export function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= 2_147_483_647 ? id : null;
}

/** Maps known errors to JSON responses; rethrows anything unexpected. */
export function errorResponse(error: unknown): Response {
  if (error instanceof ValidationError) {
    return Response.json({ error: error.message }, { status: 400 });
  }
  if (isObject(error) && error.code === "23505") {
    return Response.json({ error: "A post with this slug already exists" }, { status: 409 });
  }
  throw error;
}
