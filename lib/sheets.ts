import "server-only";
import corsi from "@/content/corsi.csv";
import eventi from "@/content/eventi.csv";
import prezzi from "@/content/prezzi.csv";
import { cached } from "@/lib/cache";
import type { Localized } from "@/lib/i18n";
import { sheetLinks } from "@/lib/sheetLinks";

/** One row of a tab, keyed by the column names in its first row. */
export type Row = Record<string, string>;

export type SheetName = keyof typeof sheetLinks;

/** The templates in content/, built into the code (see the *.csv rule in next.config.ts). */
const templates: Record<SheetName, string> = { corsi, prezzi, eventi };

/**
 * Reads one tab of the content spreadsheet: from its "Publish to web" CSV link in
 * `lib/sheetLinks.ts`, or, while that link is empty, from the template in /content.
 * Blank rows are skipped.
 *
 * A downloaded tab is reused for 5 minutes (lib/cache.ts), so visits do not wait for Google.
 * If Google does not answer, the last good copy is used; with none, the build fails (so a
 * broken link is noticed before going live) and a running site falls back to the template.
 */
export async function readSheet(name: SheetName): Promise<Row[]> {
  const url = sheetLinks[name];
  let text = templates[name];
  if (url) {
    try {
      text = await cached(`sheet ${name} ${url}`, { fresh: 5 * 60, keep: 7 * 24 * 60 * 60 }, () => download(name, url));
    } catch (error) {
      if (process.env.NEXT_PHASE === "phase-production-build") throw error;
      console.error(`${String(error)} Showing the template in content/${name}.csv instead.`);
    }
  }
  return toRows(parseCsv(text));
}

async function download(name: SheetName, url: string): Promise<string> {
  const response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(8000) });
  const type = response.headers.get("content-type") ?? "";
  if (!response.ok || !type.includes("text/csv")) {
    throw new Error(
      `The "${name}" sheet did not return a CSV (HTTP ${response.status}, ${type || "no content type"}). ` +
        `Check that the tab is published to the web as CSV and that its link in lib/sheetLinks.ts is correct.`,
    );
  }
  return response.text();
}

/** Splits CSV text into cells (RFC 4180: quoted cells may hold commas, quotes and line breaks). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const source = text.replace(/^﻿/, "");

  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  if (cell || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function toRows(cells: string[][]): Row[] {
  const [header = [], ...body] = cells;
  const keys = header.map((key) => key.trim().toLowerCase());
  return body
    .filter((cells) => cells.some((cell) => cell.trim()))
    .map((cells) => Object.fromEntries(keys.map((key, i) => [key, (cells[i] ?? "").trim()])));
}

// ---- Reading cells

/**
 * A translated value from the columns `name` (Italian), `name_de` and `name_en`.
 * Null when the Italian cell is empty; an empty German or English cell falls back to Italian.
 */
export function localized(row: Row, name: string): Localized | null {
  if (!row[name]) return null;
  return { it: row[name], de: row[`${name}_de`] || undefined, en: row[`${name}_en`] || undefined };
}

/** "sì", "si", "x", "yes", "true" and "1" count as yes. */
export function yes(value: string | undefined): boolean {
  return ["sì", "si", "x", "yes", "true", "1"].includes((value ?? "").trim().toLowerCase());
}

/** A price in euro as cents: "300", "7,50", "€ 7.50" and "1.000,00 €" all work. Null if there is none. */
export function cents(value: string | undefined): number | null {
  let number = (value ?? "").replace(/[^\d.,]/g, "");
  if (!/\d/.test(number)) return null;
  // The last separator is the decimal one; the others group thousands
  const decimal = Math.max(number.lastIndexOf(","), number.lastIndexOf("."));
  if (decimal !== -1 && number.length - decimal - 1 <= 2) {
    number = `${number.slice(0, decimal).replace(/[.,]/g, "")}.${number.slice(decimal + 1)}`;
  } else {
    number = number.replace(/[.,]/g, "");
  }
  return Math.round(Number(number) * 100);
}

/** A date written as 31/12/2026 (as Google Sheets shows it in Italian) or 2026-12-31, as ISO. */
export function isoDate(value: string | undefined): string | null {
  const text = (value ?? "").trim();
  const italian = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(text);
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text);
  let year: string, month: string, day: string;
  if (italian) [, day, month, year] = italian;
  else if (iso) [, year, month, day] = iso;
  else return null;
  const date = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  // Rejects impossible dates such as 31/02
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date) ? date : null;
}

/** An http(s) link or a path in /public, or null (so no javascript: links or //other-site paths). */
export function url(value: string | undefined): string | null {
  const text = (value ?? "").trim();
  return /^(https?:\/\/|\/(?!\/))/.test(text) ? text : null;
}
