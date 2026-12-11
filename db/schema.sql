-- Chiodo Fisso database schema (PostgreSQL 14+)
--
-- Translatable text is stored as jsonb in the shape
--   {"it": "...", "de": "...", "en": "..."}
-- Italian ("it") is required; missing languages fall back to Italian.

CREATE TABLE IF NOT EXISTS posts (
  id            serial PRIMARY KEY,
  slug          text NOT NULL UNIQUE,
  title         jsonb NOT NULL,
  excerpt       jsonb NOT NULL DEFAULT '{"it": ""}',
  body          jsonb NOT NULL,
  cover_url     text,
  published_at  timestamptz NOT NULL DEFAULT now(),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT posts_title_it CHECK (title ? 'it'),
  CONSTRAINT posts_body_it  CHECK (body ? 'it')
);

CREATE INDEX IF NOT EXISTS posts_published_at_idx ON posts (published_at DESC);

-- Photos inside a blog post
CREATE TABLE IF NOT EXISTS post_images (
  id        serial PRIMARY KEY,
  post_id   integer NOT NULL REFERENCES posts (id) ON DELETE CASCADE,
  url       text NOT NULL,
  alt       jsonb NOT NULL DEFAULT '{"it": ""}',
  position  integer NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS post_images_post_id_idx ON post_images (post_id, position);

-- Standalone photo gallery
CREATE TABLE IF NOT EXISTS gallery_images (
  id          serial PRIMARY KEY,
  url         text NOT NULL,
  alt         jsonb NOT NULL DEFAULT '{"it": ""}',
  position    integer NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- schedule and price_label are optional: leave them NULL for "coming soon" courses.
CREATE TABLE IF NOT EXISTS courses (
  id               serial PRIMARY KEY,
  name             jsonb NOT NULL,
  description      jsonb,
  instructor       text,
  instructor_role  jsonb,
  image_url        text,
  schedule         jsonb,
  price_label      jsonb,
  position         integer NOT NULL DEFAULT 0
);

-- Memberships / entry tickets
CREATE TABLE IF NOT EXISTS plans (
  id           serial PRIMARY KEY,
  name         jsonb NOT NULL,
  price_cents  integer NOT NULL CHECK (price_cents >= 0),
  period       jsonb NOT NULL,
  features     jsonb NOT NULL DEFAULT '{"it": []}', -- {"it": ["..."], "de": [...], "en": [...]}
  highlighted  boolean NOT NULL DEFAULT false,
  position     integer NOT NULL DEFAULT 0
);
