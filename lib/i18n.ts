// Plain module (no server-only imports) so it can be used by proxy.ts,
// server components and client components alike.

export const locales = ["it", "de", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "it";

export const localeNames: Record<Locale, string> = {
  it: "Italiano",
  de: "Deutsch",
  en: "English",
};

export function hasLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** A value translated into each supported locale. Italian is always required. */
export type Localized<T = string> = { it: T } & Partial<Record<Locale, T>>;

/** Returns the value for `lang`, falling back to Italian. */
export function pick<T>(value: Localized<T>, lang: Locale): T {
  return value[lang] ?? value.it;
}

/** Replaces `{name}` placeholders, e.g. format("{count} foto", { count: 3 }). */
export function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

/** BCP 47 tags used for number and date formatting. */
export const intlLocale: Record<Locale, string> = {
  it: "it-IT",
  de: "de-DE",
  en: "en-GB",
};

/** A price in euro from cents, without decimals when it is a whole number: "35 €", "€7.50". */
export function formatPrice(cents: number, lang: Locale) {
  return new Intl.NumberFormat(intlLocale[lang], {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

/**
 * Picks the best supported locale from an Accept-Language header,
 * e.g. "de-CH,de;q=0.9,en;q=0.8" -> "de".
 */
export function matchLocale(acceptLanguage: string | null): Locale {
  if (!acceptLanguage) return defaultLocale;
  const ranked = acceptLanguage
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { tag: tag.toLowerCase(), q: q ? Number(q.trim().slice(2)) : 1 };
    })
    .filter((entry) => entry.tag && !Number.isNaN(entry.q))
    .sort((a, b) => b.q - a.q);

  for (const { tag } of ranked) {
    const base = tag.split("-")[0];
    if (hasLocale(base)) return base;
  }
  return defaultLocale;
}
