import type { Dictionary } from "@/app/[lang]/dictionaries";
import { ArrowIcon, WhatsAppIcon } from "@/components/icons";
import Sign, { type Side } from "@/components/wall/Sign";
import { site, whatsappUrl } from "@/lib/site";

/** Stylized map illustration (links to Google Maps). */
function MapCard({ label }: { label: string }) {
  return (
    <a
      href={site.mapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative block overflow-hidden rounded-xl border-2 border-ink bg-[#f4efe4] transition-transform duration-150 active:scale-[0.98]"
    >
      <svg viewBox="0 0 360 240" aria-hidden="true" className="block w-full">
        <rect x="210" y="16" width="70" height="50" rx="6" fill="#a9d46f" />
        <rect x="26" y="150" width="80" height="50" rx="6" fill="#a9d46f" />
        <path d="M0 200 C80 182 140 226 220 205 S330 186 360 196 V240 H0Z" fill="#8ec8f2" />
        <g stroke="#fff" strokeWidth="18" fill="none" strokeLinecap="round">
          <path d="M-10 100 H370" />
          <path d="M150 -10 V250" />
          <path d="M20 30 L340 170" />
        </g>
        <g stroke="var(--sun)" strokeWidth="11" fill="none" strokeLinecap="round">
          <path d="M-10 100 H370" />
          <path d="M150 -10 V250" />
          <path d="M20 30 L340 170" />
        </g>
        <path
          className="route-march"
          d="M80 180 L150 160 L150 100 L248 100"
          stroke="var(--orange)"
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="2 10"
        />
        <g transform="translate(248 100)">
          <g className="pin-bounce">
            <path d="M0 0 C-16 -22 -22 -32 -22 -42 A22 22 0 0 1 22 -42 C22 -32 16 -22 0 0Z" fill="var(--orange)" stroke="var(--ink)" strokeWidth="3" />
            <circle cx="0" cy="-42" r="8" fill="#fff" stroke="var(--ink)" strokeWidth="3" />
          </g>
        </g>
      </svg>
      <span className="btn btn-sm btn-paper absolute bottom-3 left-3">
        {label}
        <ArrowIcon className="h-3.5 w-3.5 -rotate-45" />
      </span>
    </a>
  );
}

export default function Contacts({ dict, title, side }: { dict: Dictionary["contacts"]; title: string; side: Side }) {
  return (
    <Sign id="contacts" side={side} grade="7c" tape="var(--teal)" title={title}>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="min-w-0">
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-xl border-2 border-ink bg-green p-3 transition-transform min-[360px]:gap-3 duration-150 active:scale-[0.98]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-paper min-[360px]:h-11 min-[360px]:w-11">
              <WhatsAppIcon />
            </span>
            <span>
              <span className="block text-sm font-semibold">{dict.whatsapp}</span>
              <span className="display-narrow block whitespace-nowrap text-[clamp(0.9rem,4.6vw,1.25rem)] font-black">{site.whatsappDisplay}</span>
            </span>
          </a>

          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
            <div>
              <dt className="display-narrow text-muted">{dict.addressLabel}</dt>
              <dd className="mt-0.5 font-semibold">{dict.address}</dd>
            </div>
            <div>
              <dt className="display-narrow text-muted">{dict.emailLabel}</dt>
              <dd className="mt-0.5 font-semibold">
                <a href={`mailto:${dict.email}`} className="underline decoration-2 underline-offset-2 [overflow-wrap:anywhere]">
                  {dict.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="display-narrow text-muted">{dict.socialLabel}</dt>
              <dd className="mt-1 flex flex-wrap gap-2">
                {site.social.map((s) => (
                  <a
                    key={s.name}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border-2 border-ink bg-paper px-3 py-1 font-semibold transition-colors hover:bg-orange"
                  >
                    {s.name}
                  </a>
                ))}
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <MapCard label={dict.openMap} />
        </div>
      </div>
    </Sign>
  );
}
