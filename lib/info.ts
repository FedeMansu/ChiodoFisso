import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { query } from "@/lib/db";
import type { Course, Plan } from "@/types";

// Courses and plans are edited directly in the database (see README).
export const INFO_TAG = "info";

export async function getCourses(): Promise<Course[]> {
  "use cache";
  cacheTag(INFO_TAG);
  cacheLife("hours");
  return query<Course>(
    `SELECT id, name, description, instructor, instructor_role AS "instructorRole",
            image_url AS "imageUrl", schedule, price_label AS "priceLabel"
       FROM courses ORDER BY position, id`,
  );
}

export async function getPlans(): Promise<Plan[]> {
  "use cache";
  cacheTag(INFO_TAG);
  cacheLife("hours");
  return query<Plan>(
    `SELECT id, name, price_cents AS "priceCents", period, features, highlighted
       FROM plans ORDER BY position, id`,
  );
}
