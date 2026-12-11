import "server-only";
import type { Locale } from "@/lib/i18n";
import type it from "./dictionaries/it.json";

export type Dictionary = typeof it;

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  it: () => import("./dictionaries/it.json").then((m) => m.default),
  de: () => import("./dictionaries/de.json").then((m) => m.default),
  en: () => import("./dictionaries/en.json").then((m) => m.default),
};

export const getDictionary = (locale: Locale) => dictionaries[locale]();
