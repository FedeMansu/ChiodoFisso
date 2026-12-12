import Image from "next/image";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { site } from "@/lib/site";

/**
 * The foot of the wall, on OSB like the wall panels: sponsors and copyright. The
 * language switcher is in the header, the socials in the contacts sign.
 * Kept short on purpose: at the bottom of the page the crash pad above it must
 * still be on screen, because that is where the goat lands.
 */
export default function Footer({ dict }: { dict: Dictionary }) {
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

        <p className="mt-6 border-t-2 border-dashed border-ink/25 pt-5 text-xs text-ink/65">
          © {site.name} {site.town} · {dict.footer.rights}
        </p>
      </div>
    </footer>
  );
}
