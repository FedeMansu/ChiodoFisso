import "server-only";
import { intlLocale, pick, type Locale } from "@/lib/i18n";
import { getEvents } from "@/lib/content";
import type { AlbumView } from "@/types";

/** Events as gallery cards, localized, newest first. The photos are on Google Photos. */
export async function getAlbums(lang: Locale): Promise<AlbumView[]> {
  const events = await getEvents();
  const dateFormat = new Intl.DateTimeFormat(intlLocale[lang], {
    dateStyle: "long",
    timeZone: "Europe/Rome",
  });

  return events.map((event) => ({
    id: event.id,
    title: pick(event.title, lang),
    albumUrl: event.albumUrl,
    coverUrl: event.coverUrl,
    // Noon in Rome, so the formatted day is the one written in the sheet
    date: dateFormat.format(new Date(`${event.date}T12:00:00+01:00`)),
    dateTime: event.date,
  }));
}
