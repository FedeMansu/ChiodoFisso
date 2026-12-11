import Link from "next/link";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import Goat from "@/components/goat/Goat";
import { locales, localeNames, type Locale } from "@/lib/i18n";
import { site } from "@/lib/site";

/**
 * The gym floor: sponsors, socials, languages. Kept short on purpose: at the
 * bottom of the page the crash pad above it must still be on screen, because
 * that is where the goat lands.
 */
export default function Footer({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  return (
    <footer className="border-t-2 border-ink bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
        <section aria-labelledby="sponsors-title" className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
          <h2 id="sponsors-title" className="display-narrow text-xs text-paper/55">
            {dict.sponsors.title}
          </h2>
          <ul className="display flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {site.sponsors.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </section>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t-2 border-dashed border-paper/20 pt-6 text-sm font-semibold">
          <a href="#top" className="flex items-center gap-2.5 hover:text-sun">
            <span className="rounded-full bg-paper p-1">
              <Goat className="w-7" sizes="28px" />
            </span>
            <span>↑ {dict.nav.backToTop}</span>
          </a>
          <ul className="flex flex-wrap gap-4">
            {site.social.map((s) => (
              <li key={s.name}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-sun">
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
          <ul className="flex flex-wrap gap-4">
            {locales.map((locale) => (
              <li key={locale}>
                <Link
                  href={`/${locale}`}
                  hrefLang={locale}
                  aria-current={locale === lang ? "true" : undefined}
                  className={locale === lang ? "text-sun" : "hover:text-sun"}
                >
                  {localeNames[locale]}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-5 text-xs text-paper/55">
          © {site.name} {site.town} · {dict.footer.rights}
        </p>
      </div>
    </footer>
  );
}
