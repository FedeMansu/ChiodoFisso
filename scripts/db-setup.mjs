// Prepares the database for local development.
//
//   npm run db:setup   creates the tables and, if the database is empty, loads the sample content
//   npm run db:reset   drops everything and starts again from schema + sample content
//
// Reads DATABASE_URL from .env.local (or the environment).
import { readFileSync } from "node:fs";
import pg from "pg";

try {
  process.loadEnvFile(new URL("../.env.local", import.meta.url));
} catch {
  // No .env.local: rely on the environment
}

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Copy .env.example to .env.local.");
  process.exit(1);
}

const reset = process.argv.includes("--reset");
const sql = (file) => readFileSync(new URL(`../db/${file}`, import.meta.url), "utf8");

const client = new pg.Client({ connectionString: url });
try {
  await client.connect();
} catch (error) {
  console.error(`Cannot connect to the database (${error.code ?? error.message}).`);
  console.error("Is it running? Start it in another terminal with: npm run db");
  process.exit(1);
}

try {
  if (reset) {
    await client.query("DROP TABLE IF EXISTS post_images, posts, gallery_images, courses, plans CASCADE");
    console.log("✓ Dropped existing tables");
  }

  await client.query(sql("schema.sql"));
  console.log("✓ Schema ready");

  const { rows } = await client.query(
    "SELECT (SELECT count(*) FROM posts) + (SELECT count(*) FROM courses) + (SELECT count(*) FROM plans) + (SELECT count(*) FROM gallery_images) AS n",
  );
  if (Number(rows[0].n) === 0) {
    await client.query(sql("seed.sql"));
    console.log("✓ Sample content loaded (db/seed.sql)");
  } else {
    console.log("• The database already has content: sample data not loaded (use npm run db:reset to start over)");
  }
} finally {
  await client.end();
}
