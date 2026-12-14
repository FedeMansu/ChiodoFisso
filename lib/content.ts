import "server-only";
import { photo } from "@/lib/photos";
import { cents, isoDate, localized, readSheet, url, yes } from "@/lib/sheets";
import type { Course, Event, Plan } from "@/types";

// Courses, prices and events come from the content spreadsheet on Google Sheets (see README).
// The page is regenerated at most every 5 minutes (revalidate in app/[lang]/page.tsx), and
// Google takes a few minutes to update a published tab: an edit shows within about 5–10 minutes.

/** The "corsi" tab: one course per row, in order. A row with "no" under "attivo" is hidden. */
export async function getCourses(): Promise<Course[]> {
  const rows = await readSheet("corsi");
  const courses = rows.flatMap((row, i) => {
    const name = localized(row, "nome");
    if (!name || (row.attivo && !yes(row.attivo))) return [];
    return [
      {
        id: i,
        name,
        description: localized(row, "descrizione"),
        instructor: row.istruttore || null,
        instructorRole: localized(row, "ruolo"),
        imageUrl: url(row.foto),
        schedule: localized(row, "orari"),
        priceLabel: localized(row, "prezzo"),
      },
    ];
  });
  // Google Photos links become their image (cards are at most ~400px wide, so 800 for sharp screens)
  return Promise.all(courses.map(async (course) => ({ ...course, imageUrl: await photo(course.imageUrl, 800) })));
}

/**
 * The "prezzi" tab, read top to bottom. The "tipo" column says what each row is:
 * - card: a ticket (nome, prezzo, nota = the small line under the price, evidenziato = sì
 *   for the inverted card with the sign-up button)
 * - voce: a line in the list of the card above
 * - riduzione: a reduced price of the card above (nome = who, e.g. "5–14 anni"); the card then
 *   shows a price list, with its nota as the label of the main price
 * - extra: an add-on of the card above, such as shoe rental, shown as a small line at its bottom
 */
export async function getPlans(): Promise<Plan[]> {
  const rows = await readSheet("prezzi");
  const plans: Plan[] = [];

  for (const [i, row] of rows.entries()) {
    const kind = (row.tipo ?? "").toLowerCase();
    const name = localized(row, "nome");
    const price = cents(row.prezzo);
    const current = plans.at(-1);
    if (!name) continue;

    if (kind === "card" && price !== null) {
      plans.push({
        id: i,
        name,
        priceCents: price,
        period: localized(row, "nota") ?? { it: "" },
        features: [],
        tiers: [],
        extras: [],
        highlighted: yes(row.evidenziato),
      });
    } else if (kind === "voce" && current) {
      current.features.push(name);
    } else if (kind === "riduzione" && current && price !== null) {
      current.tiers.push({ label: name, priceCents: price });
    } else if (kind === "extra" && current && price !== null) {
      current.extras.push({ label: name, priceCents: price });
    } else {
      console.warn(`Prezzi sheet, row ${i + 2}: skipped (tipo "${row.tipo}", prezzo "${row.prezzo}")`);
    }
  }
  return plans;
}

/** The "eventi" tab: events with a date and a Google Photos album link, newest first. */
export async function getEvents(): Promise<Event[]> {
  const rows = await readSheet("eventi");
  const events = rows
    .flatMap((row, i) => {
      const title = localized(row, "titolo");
      const date = isoDate(row.data);
      const albumUrl = url(row.album);
      if (!title || !date || !albumUrl) {
        console.warn(`Eventi sheet, row ${i + 2}: skipped (it needs titolo, data and album)`);
        return [];
      }
      return [{ id: i, title, date, albumUrl, coverUrl: url(row.copertina) }];
    })
    .sort((a, b) => b.date.localeCompare(a.date));
  // A Google Photos link as cover becomes its image
  return Promise.all(events.map(async (event) => ({ ...event, coverUrl: await photo(event.coverUrl, 1200) })));
}
