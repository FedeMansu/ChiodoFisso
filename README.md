# Chiodo Fisso

Single-page website for Chiodo Fisso, the bouldering gym in Tolmezzo, in Italian, German and English.

### The design: "la parete"

The whole page is a bouldering wall, designed for phones first. The background is a grey panel with a grid of bolt holes. Every section is a **sign** bolted to the wall, with an ink outline, a hard shadow, a bolt in each corner, and a tape label with a boulder grade (4, 5a, … 7c: the page gets "harder" as you go down). Signs alternate between the left and the right, and the strip of wall left free beside them carries the **route**: orange holds in a zig-zag, plus smaller holds of other colours for decoration.

The page has:

- **Hero**: the orange start panel with the logo. The route begins here, at the "Start" tape.
- **Opening hours**, then the newest post as the **next event**
- **Events and news**: older posts, swiped sideways on phones. Each post opens in a modal and has its own link (`/it#post-<slug>`)
- **Courses** (swipeable cards), **prices** ("Come accedere"), **the gym in numbers**, **gallery**, **merch** and **contacts**
- The **crash pad** at the foot of the wall, then the footer with the **sponsors**

Logo and goat come from the gym's Canva design. The font is [Archivo](https://fonts.google.com/specimen/Archivo): extra-wide black caps for headings, normal width for text.

### The climbing goat

[components/wall/ClimbingRoute.tsx](components/wall/ClimbingRoute.tsx) lays the holds out from the page itself:

- two in the hero (`data-route-start`)
- a zig-zag beside every sign (`data-sign`, `data-side`)
- one in each gap between signs, where the route crosses over
- the crash pad at the end (`data-route-end`)

As you scroll, the goat climbs down the route so it stays a little below the middle of the screen. Each move is a crouch, a jump, a stretch in the air and a squashed landing, with the goat facing and tilting towards the next hold. If you scroll fast it makes one long jump; if you scroll up it climbs back up. When you reach the bottom it lands on the crash pad and cheers, and tapping it makes it bleat. The route is recalculated whenever the layout changes (fonts, images, rotating the phone).

Other animations: the hero logo bounces in, signs swing into place as if just hung, holds and tape labels pop on, rows rise, prices pop, and buttons press in when tapped. Scroll-driven effects use CSS scroll-driven animations; in browsers without support the content is simply shown. All animations are turned off for visitors who have *reduce motion* enabled.

Built with Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS v4 and PostgreSQL.

## Getting started

Requirements: Node 22+ (Node 20.12+ also works). No Postgres installation is needed for local development.

### Local development (built-in database)

The project ships with [PGlite](https://pglite.dev), a full Postgres that runs inside Node. Its data is saved in `.pglite/`, which git ignores.

```bash
npm install
cp .env.example .env.local   # DATABASE_URL=postgres://postgres:postgres@127.0.0.1:54320/postgres
                             # ADMIN_TOKEN=<a random secret, e.g. openssl rand -hex 24>

npm run dev
```

`npm run dev` starts the local database (unless it is already running), creates the tables, loads the sample content the first time, and then starts Next.js. Ctrl+C stops everything.

Open [http://localhost:3000](http://localhost:3000). You are redirected to `/it`, `/de` or `/en` based on your browser language.

| Command | What it does |
|---|---|
| `npm run dev` | Database + setup + `next dev`. Extra options go after `--`, e.g. `npm run dev -- -p 3001` |
| `npm run db` | Starts only the local database on port 54320 (for `npm run build` / `npm start`) |
| `npm run db:setup` | Creates the tables and, only if the database is empty, loads `db/seed.sql` |
| `npm run db:reset` | Deletes everything and starts again from the schema and sample content |

> The page is prerendered from the database, so the database must also be running during `npm run build` and `npm start`.

### Production

Use a real PostgreSQL 14+ server and set `DATABASE_URL` and `ADMIN_TOKEN` in the environment. Load `db/schema.sql` once (for example with `psql "$DATABASE_URL" -f db/schema.sql`). `db/seed.sql` is only sample content.

## Editing content

### Static text (`app/[lang]/dictionaries/*.json`)

Opening hours, the gym in numbers (`facts`), merch, contacts and all UI labels live in one JSON file per language: `it.json`, `de.json` and `en.json`. Keep the same keys in all three files. The Friulian lines ("No sta fa la cjavre… us spietìn!") are intentionally the same in every language.

### Site settings (`lib/site.ts`)

These are the same in every language: the WhatsApp number, social profiles, the Google Maps link and the sponsors.

> **Before going live:**
> - The **address** and **email** in the dictionaries are placeholders. The Canva design only had template text there.
> - Check the **social profile URLs** in `lib/site.ts`. They are derived from the handle `@chiodofissotolmezzo`.
> - Replace the **placeholder photos** of courses, posts and the gallery in the database.

### Brand assets (`public/brand/`)

- `capretta.png`: the goat
- `chiodo-fisso-scritta.png`: the logo lettering

The halftone eye bolt that completes the logo is drawn as SVG dots in [components/brand/chiodoHalftone.ts](components/brand/chiodoHalftone.ts), so it can be animated and recoloured.

### Blog posts and gallery (API)

Write requests need the header `Authorization: Bearer $ADMIN_TOKEN`. Reads are public.

| Method | Path | What it does |
|---|---|---|
| `GET` | `/api/posts` | List published posts with their photos |
| `POST` | `/api/posts` | Create a post |
| `GET` | `/api/posts/:id` | Get one post (including scheduled ones) |
| `PUT` | `/api/posts/:id` | Update the fields sent. Sending `images` replaces all photos |
| `DELETE` | `/api/posts/:id` | Delete a post and its photos |
| `GET` | `/api/gallery` | List gallery photos |
| `POST` | `/api/gallery` | Add a gallery photo |
| `DELETE` | `/api/gallery/:id` | Remove a gallery photo |

Translatable fields are objects with one key per language. `it` is required; a missing `de` or `en` falls back to Italian.

```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "slug": "serata-film-2027",
    "title":   { "it": "Serata film", "de": "Filmabend", "en": "Film night" },
    "excerpt": { "it": "Venerdì proiettiamo il Reel Rock." },
    "body":    { "it": "Primo paragrafo.\n\nSecondo paragrafo.", "en": "First paragraph.\n\nSecond paragraph." },
    "coverUrl": "/uploads/film-cover.jpg",
    "publishedAt": "2027-01-15T18:00:00+01:00",
    "images": [
      { "url": "/uploads/film-1.jpg", "alt": { "it": "La sala", "en": "The room" } },
      { "url": "/uploads/film-2.jpg" }
    ]
  }'

curl -X POST http://localhost:3000/api/gallery \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "url": "/uploads/wall.jpg", "alt": { "it": "Parete nord", "en": "North wall" } }'
```

Notes:

- `slug` uses lowercase letters, digits and dashes, and must be unique. A duplicate returns 409.
- The body is plain text. A blank line starts a new paragraph.
- `publishedAt` is optional. A future date schedules the post.
- If `coverUrl` is omitted, the first photo is used as the cover.
- After a change, the page updates on the next visit or two. The first request may still serve the cached version while it refreshes.

### Photos

Photos are stored as URLs:

- **Local files:** put them in `public/uploads/` and reference them as `/uploads/name.jpg`.
- **External hosts** (a CDN or object storage, for example): add the host to `images.remotePatterns` in `next.config.ts`.

The sample content uses placeholder images from `picsum.photos`. Replace them with real photos of the gym.

### Courses and plans

Edit these directly in the database: the `courses` and `plans` tables. Text columns use the same `{"it": …, "de": …, "en": …}` JSON format. Prices are in cents (`5500` = €55). The page picks up changes within an hour, or immediately after a redeploy.

- **Courses:** `instructor`, `instructor_role`, `image_url`, `schedule` and `price_label` are all optional. While every course has no schedule and no price, the section shows the "Corsi in arrivo!" badge. Each card has a WhatsApp button that pre-fills the course name.
- **Plans:** rows follow `position`. `period` is the small line under the price (leave it empty to hide it), and `features` are the short lines under the name.

## Folder structure

    chiodofisso/
    ├── app/
    │   ├── [lang]/                   # it | de | en
    │   │   ├── layout.tsx            # root layout, fonts, localized metadata
    │   │   ├── page.tsx              # the single page
    │   │   ├── dictionaries.ts       # loads the UI text for a language
    │   │   └── dictionaries/         # it.json, de.json, en.json
    │   ├── api/
    │   │   ├── posts/route.ts        # GET list, POST create
    │   │   ├── posts/[id]/route.ts   # GET one, PUT, DELETE
    │   │   ├── gallery/route.ts      # GET list, POST add image
    │   │   └── gallery/[id]/route.ts # DELETE
    │   ├── global-not-found.tsx      # 404 for unknown URLs
    │   └── globals.css               # Tailwind, palette, wall, signs, buttons, animations
    ├── components/
    │   ├── Navbar.tsx, Footer.tsx, Logo.tsx, icons.tsx
    │   ├── wall/                     # Sign (section card), ClimbingRoute (holds + goat), CrashPad
    │   ├── brand/                    # full logo with the halftone chiodo
    │   ├── goat/Goat.tsx             # the goat image
    │   ├── sections/                 # Hero, Info, Posts, Courses, Plans, Gallery, Facts, Merch, Contacts
    │   ├── PostCard.tsx, PostModal.tsx
    │   ├── GalleryGrid.tsx
    │   └── Lightbox.tsx              # shared full-screen photo viewer
    ├── lib/
    │   ├── db.ts                     # Postgres pool
    │   ├── posts.ts, gallery.ts      # queries (cached reads + writes)
    │   ├── info.ts                   # courses and plans
    │   ├── i18n.ts                   # locales, fallback, Accept-Language matching
    │   ├── site.ts                   # WhatsApp, socials, sponsors
    │   ├── postViews.ts              # localized posts for the page
    │   ├── auth.ts, validation.ts    # API token check and input validation
    │   └── useUrlHash.ts             # opens posts from #post-<slug>
    ├── db/
    │   ├── schema.sql
    │   └── seed.sql                  # sample content in 3 languages
    ├── public/brand/                 # goat and logo lettering (from the Canva design)
    ├── scripts/
    │   ├── dev.mjs                   # npm run dev: database + setup + next dev
    │   └── db-setup.mjs              # npm run db:setup / db:reset
    ├── types/index.ts
    ├── proxy.ts                      # redirects / to the visitor's language
    └── .env.example
