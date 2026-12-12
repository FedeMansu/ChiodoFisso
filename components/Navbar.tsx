"use client";

import Link from "next/link";
import { useState, type MouseEvent } from "react";
import Logo from "@/components/Logo";
import { HOLD_SHAPES, HOLD_VIEWBOX } from "@/components/wall/holdShapes";
import { localeNames, locales, type Locale } from "@/lib/i18n";
import { site } from "@/lib/site";

interface NavLabels {
  info: string;
  courses: string;
  plans: string;
  gallery: string;
  merch: string;
  contacts: string;
  menu: string;
  language: string;
}

// In page order (the gym facts, first on the page, have no menu entry)
const ALL_SECTIONS = ["info", "plans", "courses", "gallery", "merch", "contacts"] as const;
const SECTIONS = ALL_SECTIONS.filter((id) => id !== "merch" || site.merch);
// Each menu entry gets a hold of a different colour
const HOLD_COLORS = ["var(--sun)", "var(--violet)", "var(--orange)", "var(--teal)", "var(--pink)", "var(--green)"];

/**
 * Scrolls to a section from the menu. The browser's own jump measures the target with its
 * entrance animation applied (a sign not yet in view is still shifted down), so it can land
 * too far: offsets ignore transforms. Keeps the hash in the URL; CSS scroll-behavior applies.
 */
function goTo(event: MouseEvent<HTMLAnchorElement>, id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  event.preventDefault();
  let top = 0;
  for (let node: HTMLElement | null = target; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop;
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  window.scrollTo({ top: top - padding });
  history.pushState(null, "", `#${id}`);
}

function LanguageSwitcher({ lang, label }: { lang: Locale; label: string }) {
  return (
    <ul aria-label={label} className="flex gap-1">
      {locales.map((locale) => (
        <li key={locale}>
          {/* Same page in another language: stay at the same point instead of going back to the top */}
          <Link
            href={`/${locale}`}
            scroll={false}
            hrefLang={locale}
            lang={locale}
            title={localeNames[locale]}
            aria-current={locale === lang ? "true" : undefined}
            className={`display block rounded-md border-2 px-2 py-1 text-xs transition-colors ${
              locale === lang ? "border-ink bg-orange" : "border-transparent hover:border-orange"
            }`}
          >
            {locale}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Navbar({ lang, labels }: { lang: Locale; labels: NavLabels }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b-2 border-ink bg-paper">
      <nav className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
        <a href="#top" aria-label="Chiodo Fisso" onClick={() => setOpen(false)}>
          <Logo />
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {SECTIONS.map((id) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={(event) => goTo(event, id)}
                className="display-narrow rounded-md px-2.5 py-1.5 text-sm transition-colors hover:bg-orange"
              >
                {labels[id]}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden lg:block">
          <LanguageSwitcher lang={lang} label={labels.language} />
        </div>

        <button
          type="button"
          className="btn btn-sm h-11 w-11 p-0 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={labels.menu}
          onClick={() => setOpen((value) => !value)}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </nav>

      <div id="mobile-menu" hidden={!open} className="border-t-2 border-ink bg-paper lg:hidden">
        <ul className="mx-auto flex max-w-6xl flex-col px-4 py-2">
          {SECTIONS.map((id, i) => (
            <li key={id} className="border-b-2 border-dashed border-line last:border-0">
              <a
                href={`#${id}`}
                onClick={(event) => {
                  setOpen(false);
                  goTo(event, id);
                }}
                className="display flex items-center gap-3 py-3.5 text-xl"
              >
                <svg viewBox={HOLD_VIEWBOX} aria-hidden="true" className="h-5 w-6 shrink-0" style={{ rotate: `${i * 67}deg` }}>
                  <path
                    d={HOLD_SHAPES[0]}
                    fill={HOLD_COLORS[i % HOLD_COLORS.length]}
                    stroke="var(--ink)"
                    strokeWidth="2.5"
                  />
                </svg>
                {labels[id]}
              </a>
            </li>
          ))}
        </ul>
        <div className="mx-auto max-w-6xl px-4 pb-4">
          <LanguageSwitcher lang={lang} label={labels.language} />
        </div>
      </div>
    </header>
  );
}
