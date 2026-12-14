import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import type { Locale } from "@/lib/i18n";
import { site } from "@/lib/site";

/**
 * The foot of the wall, on OSB like the wall panels: sponsors, then who runs the site (the
 * association's details from lib/site.ts, those filled in) and the privacy notice link. The
 * language switcher is in the header, the socials in the contacts sign.
 * Kept short on purpose: at the bottom of the page the crash pad above it must
 * still be on screen, because that is where the goat lands.
 */
export default function Footer({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const { legal } = site;
  const details = [
    legal.address,
    legal.taxCode && `${dict.footer.taxCode} ${legal.taxCode}`,
    legal.vatNumber && `${dict.footer.vatNumber} ${legal.vatNumber}`,
  ].filter(Boolean);

  return (
    <footer className="osb border-t-2 border-ink text-ink">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
        <section aria-labelledby="sponsors-title" className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h2 id="sponsors-title" className="display-narrow text-xs text-ink">
            {dict.sponsors.title}
          </h2>
          <ul className="flex flex-wrap items-center gap-x-8 gap-y-5 [--logo-h:3.4rem] sm:gap-x-10 sm:[--logo-h:4.2rem]">
            {site.sponsors.map(({ name, logo, url }) => (
              <li key={name}>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block transition-transform hover:-translate-y-0.5"
                >
                  <Image
                    src={logo.src}
                    width={logo.width}
                    height={logo.height}
                    alt={name}
                    className="w-auto"
                    // Wide logos get shorter, tall ones taller, so they all weigh about the same.
                    style={{ height: `calc(var(--logo-h) / ${Math.pow(logo.width / logo.height, 0.3).toFixed(3)})` }}
                  />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t-2 border-dashed border-ink/25 pt-5 text-xs text-ink/65">
          <p>
            © {legal.name || `${site.name} ${site.town}`} · {dict.footer.rights}
            {details.length > 0 && <span className="block">{details.join(" · ")}</span>}
          </p>
          <Link href={`/${lang}/privacy`} className="font-semibold text-ink underline decoration-2 underline-offset-4 hover:decoration-orange">
            {dict.footer.privacy}
          </Link>
        </div>
      </div>
    </footer>
  );
}
