# Chiodo Fisso

Single-page website for Chiodo Fisso, the bouldering gym in Tolmezzo, in Italian, German and English.

### The design: "la parete"

The whole page is a bouldering wall, designed for phones first, modelled on the gym's real walls: mostly light speckled panels with some OSB panels, angled seams between them, and T-nut holes in a staggered grid ([components/wall/WallPanels.tsx](components/wall/WallPanels.tsx); the textures are SVG noise in `globals.css`). The footer is OSB too. Every section is a **sign**: a white sheet taped to the wall across its top corners with orange tape, like the gym's boulder cards ([SignPanel.tsx](components/wall/SignPanel.tsx)). Signs alternate between the left and the right, and the strip of wall left free beside them carries the **route**: orange holds in a zig-zag, plus smaller holds of other colours for decoration.

The page has:

- **Hero**: split by a diagonal seam ([WallPanels.tsx](components/wall/WallPanels.tsx)): the logo high on the left on OSB, then what the gym is on a light panel ("Il Chiodo è:", a short intro with a few parts in orange), and the goat's two orange start holds at the bottom right ([Hero.tsx](components/sections/Hero.tsx)).
- **The gym in numbers** (Moonboard, boulders, …)
- **Opening hours** and, on the same sign, the **prices** ("Come accedere", with its own `#plans` anchor for the menu): one card per ticket, reduced prices as a price list, shoe rental as an add-on, and, in the highlighted card (the yearly membership), a button to subscribe online on the club's management system (Golee, `signupUrl` in `lib/site.ts`)
- **Courses** (swipeable cards), **gallery** (one card per event, linking to its photos on Google Photos), **merch** (currently turned off) and **contacts**
- The **crash pad** at the foot of the wall, drawn after the gym's Brazz pads (a partner: three folding sections, the BRAZZ tag and the Brazz logo), with the "back to top" link, then the footer with the **sponsors** and the copyright (socials are in the contacts sign, languages in the header)

Logo and goat come from the gym's Canva design. The font is [Archivo](https://fonts.google.com/specimen/Archivo): extra-wide black caps for headings, normal width for text.

### The climbing goat

[components/wall/ClimbingRoute.tsx](components/wall/ClimbingRoute.tsx) lays the holds out from the page itself:

- the two orange start holds in the hero (`data-route-start-hold`)
- a zig-zag beside every sign (`data-sign`, `data-side`)
- one in each gap between signs, where the route crosses over
- the crash pad at the end (`data-route-end`)

As you scroll, the goat climbs down the route so it stays a little below the middle of the screen. Each move is a crouch, a jump, a stretch in the air and a squashed landing, with the goat facing and tilting towards the next hold. If you scroll fast it makes one long jump; if you scroll up it climbs back up. When you reach the bottom it lands on the crash pad and cheers, and tapping it makes it bleat. The route is recalculated whenever the layout changes (fonts, images, rotating the phone).

Other animations: the hero logo bounces in, signs swing into place as if just hung, holds and tape labels pop on, rows rise, prices pop, and buttons press in when tapped. Scroll-driven effects use CSS scroll-driven animations; in browsers without support the content is simply shown. All animations are turned off for visitors who have *reduce motion* enabled.

Built with Next.js 16 (App Router), React 19 and Tailwind CSS v4. There is no database: courses, prices and events are read from a Google Sheets spreadsheet, and event photos stay on Google Photos.

## Getting started

Requirements: Node 22+ (Node 20.12+ also works).

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You are redirected to `/it`, `/de` or `/en` based on your browser language. Extra options go after `--`, e.g. `npm run dev -- -p 3001`.

No environment variables are needed. `npm run build` and `npm start` work the same way; the build reads the spreadsheet, so it needs internet access once the sheet links are set.

## Editing content

### Static text (`app/[lang]/dictionaries/*.json`)

Opening hours, the gym in numbers (`facts`), merch, contacts and all UI labels live in one JSON file per language: `it.json`, `de.json` and `en.json`. Keep the same keys in all three files.

### Site settings (`lib/site.ts`)

These are the same in every language: the WhatsApp number, social profiles, the Google Maps link, the sponsors (each needs a `logo` in `public/brand/sponsors/`, taken from its official site, and the `url` of its site; the footer sizes wide and tall logos so they look equally big), and the `merch` switch (set it to `true` to show the merch section and its menu entry again).

> **Before going live:**
> - Create the **content spreadsheet** and put its links in `lib/sheetLinks.ts` (see below).
> - Replace the **placeholder photos** of the courses and the event covers, and the placeholder album links.
> - Fill in **`legal`** (the association's full name, registered address, codice fiscale, partita IVA if any, privacy email) and **`url`** (the site's domain, for the full links search engines need). They appear in the footer and the privacy notice ([app/[lang]/privacy/page.tsx](app/[lang]/privacy/page.tsx)); empty ones are not shown, and the build prints a reminder while any is missing. Have the privacy text checked by the association.

### Brand assets (`public/brand/`)

- `capretta.png`: the goat
- `chiodo-fisso.png`: the logo


### Courses, prices and events (Google Sheets)

These live in one Google Sheets spreadsheet with three tabs, **corsi**, **prezzi** and **eventi**. The site reads each tab through its "Publish to web" CSV link, so the spreadsheet itself can stay private: only the published tabs are public, read-only.

**Setting it up (once):**

1. Create a spreadsheet in Google Sheets and import the three templates in [content/](content/) (*File → Import → Upload*, choose *Insert new sheet(s)*), one tab per file. Name the tabs `corsi`, `prezzi` and `eventi`. They already hold the current content.
2. *File → Share → Publish to web*: choose a tab, choose *Comma-separated values (.csv)*, publish and copy the link. Do it for each of the three tabs.
3. Paste the three links into [lib/sheetLinks.ts](lib/sheetLinks.ts) and deploy. (They are kept out of `lib/site.ts`, which also goes to the browser.)

While a link is empty, the site uses the matching template file in `content/` instead.

**Editing:** change the sheet; the site shows the change within about 5–10 minutes (Google takes a few minutes to update a published tab, then the site refreshes its copy). Keep the first row (the column names) as it is. Rows are shown in the order of the sheet; blank rows are ignored.

Text columns are in Italian; the same column with `_de` or `_en` at the end holds the German or English text. An empty German or English cell shows the Italian text. Prices are in euro (`300`, `7,50`). Photos are a link to an image file (it must open the image itself, not a page) or a file in `public/`, written as `/gallery/name.jpg`. A Google Photos link to a single photo also works (open the photo in a shared album and copy the address): the site finds the image behind it. Google does not document this, so if a Google Photos photo stops showing, use a direct link or a file in `public/` instead.

| Tab | Columns |
|---|---|
| `corsi` | One course per row: `nome`, `eta` (who it is for), `foto` (a photo: a file in /public, a direct image link or a Google Photos link), `attivo` (`no` hides the course; empty or `sì` shows it), then its options in numbered columns: `durata1` (length of a lesson, free text, e.g. `2h`), `prezzo1` (euro a month), `lezioni1` (lessons a month), then `durata2`, `prezzo2`, `lezioni2`, and so on (add `durata3`… for a third). Each option is a line of the card's price board. Unnumbered `durata`/`prezzo`/`lezioni` columns, and rows with an empty `nome` adding options to the course above, also still work. Each course has a WhatsApp button that pre-fills its name; the note on the medical certificate is in the dictionaries (`courses.note`). |
| `prezzi` | `tipo`, `nome`, `prezzo`, `nota`, `evidenziato`. `tipo` says what the row is: `card` is a ticket (`nota` is the small line under the price; `evidenziato` = `sì` makes it the dark card with the "Abbonati ora" button, linking to Golee); `voce` is a line in the list of the card above it; `riduzione` is a reduced price of the card above it (`nome` is who it is for, e.g. "5–14 anni"), and the card then shows a price list with its `nota` as the label of the main price (e.g. "Adulti"); `extra` is an add-on of the card above it, such as shoe rental, shown as a small line at the bottom of that card. |
| `eventi` | `data` (31/12/2026), `titolo`, `album` (the share link of the event's Google Photos album), `copertina` (optional cover photo). Events are shown newest first; a row without a date, a title or an album link is skipped. |

If a link stops returning a CSV (for example the tab was unpublished), the build fails with a message naming the tab, rather than publishing an empty section. Rows the site cannot read are skipped and noted in the server log.

## Folder structure

    chiodofisso/
    ├── app/
    │   ├── [lang]/                   # it | de | en
    │   │   ├── layout.tsx            # root layout, fonts, localized metadata
    │   │   ├── page.tsx              # the single page
    │   │   ├── dictionaries.ts       # loads the UI text for a language
    │   │   └── dictionaries/         # it.json, de.json, en.json
    │   ├── global-not-found.tsx      # 404 for unknown URLs
    │   └── globals.css               # Tailwind, palette, wall, signs, buttons, animations
    ├── components/
    │   ├── Navbar.tsx, Footer.tsx, Logo.tsx, icons.tsx
    │   ├── wall/                     # Sign (section card), WallPanels, ClimbingRoute (holds + goat), CrashPad
    │   ├── brand/                    # full logo with the halftone chiodo
    │   ├── goat/Goat.tsx             # the goat image
    │   └── sections/                 # Hero, Info, Courses, Plans, Gallery, Facts, Merch, Contacts
    ├── lib/
    │   ├── sheetLinks.ts             # the spreadsheet's published links (server only)
    │   ├── sheets.ts                 # reads a tab of the spreadsheet (CSV) and its cells
    │   ├── cache.ts                  # keeps what is downloaded from Google (memory + Cloudflare cache)
    │   ├── photos.ts                 # Google Photos links -> their image
    │   ├── images.ts                 # which photos go through the image optimizer
    │   ├── content.ts                # courses, prices and events from the sheet (cached)
    │   ├── i18n.ts                   # locales, fallback, Accept-Language matching
    │   ├── site.ts                   # WhatsApp, socials, sponsors, merch switch
    │   └── albums.ts                 # events as localized gallery cards
    ├── content/                      # templates of the three tabs (and fallback while a link is empty)
    ├── public/brand/                 # goat and logo lettering (from the Canva design)
    ├── types/index.ts
    └── proxy.ts                      # redirects / to the visitor's language
