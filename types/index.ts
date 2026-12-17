import type { Localized } from "@/lib/i18n";

export type { Localized };

// Content read from the Google Sheets spreadsheet (lib/content.ts). Ids are row numbers.

/** An event: on the page, a card in the gallery linking to its album on Google Photos. */
export interface Event {
  id: number;
  title: Localized;
  date: string; // ISO date, e.g. 2026-12-01
  /** The event's photos on Google Photos */
  albumUrl: string;
  /** Optional cover photo: a file in /public (e.g. /gallery/name.jpg) or a direct image link */
  coverUrl: string | null;
}

/** A course: who it is for and its options (how long a lesson is, what it costs). */
export interface Course {
  id: number;
  name: Localized;
  /** Who it is for, e.g. "Dai 5 (compiuti) ai 12 anni" */
  ages: Localized | null;
  /** A photo: a file in /public, a direct image link, or a Google Photos link (lib/photos.ts) */
  imageUrl: string | null;
  options: CourseOption[];
}

/** One way to take a course: lessons of a given length, so many a month, for a monthly price. */
export interface CourseOption {
  /** Length of a lesson, as written in the sheet, e.g. "2h" */
  duration: string | null;
  /** Price a month, in cents */
  priceCents: number | null;
  /** Lessons a month */
  lessons: number | null;
}

// ---- Already-localized shapes passed from server to client components

/** An event shown in the gallery: a card linking to its album on Google Photos. */
export interface AlbumView {
  id: number;
  title: string;
  albumUrl: string;
  coverUrl: string | null;
  date: string; // formatted for display
  dateTime: string; // ISO, for <time dateTime>
}

export interface Plan {
  id: number;
  name: Localized;
  priceCents: number;
  period: Localized;
  /** Short lines under the name */
  features: Localized[];
  /** Reduced prices under the main one; with tiers, `period` labels the main price */
  tiers: { label: Localized; priceCents: number }[];
  /** Add-ons (e.g. shoe rental), shown as small lines at the bottom of the card */
  extras: { label: Localized; priceCents: number }[];
  highlighted: boolean;
}
