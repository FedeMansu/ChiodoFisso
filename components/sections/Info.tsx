import Image from "next/image";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { WhatsAppIcon } from "@/components/icons";
import Sign, { type Side } from "@/components/wall/Sign";
import { whatsappUrl } from "@/lib/site";
import type { PostView } from "@/types";

/** Opening hours. */
export function Hours({ dict, side }: { dict: Dictionary["info"]; side: Side }) {
  return (
    <Sign id="info" side={side} grade="4" tape="var(--sun)" title={dict.title}>
      <p className="display-narrow text-sm text-muted">{dict.lastEntry}</p>
      <dl className="mt-3 divide-y-2 divide-dashed divide-line border-y-2 border-dashed border-line">
        {dict.hours.map((row) => (
          <div key={row.days} className="rise flex items-baseline justify-between gap-4 py-2.5">
            <dt className="font-semibold">{row.days}</dt>
            <dd className="display text-xl tabular-nums sm:text-2xl">{row.time}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-muted">{dict.note}</p>
      <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="btn btn-ink mt-6 w-full sm:w-auto">
        <WhatsAppIcon />
        {dict.write}
      </a>
    </Sign>
  );
}

/** The newest post, shown as the next event. */
export function NextEvent({ dict, event, side }: { dict: Dictionary["info"]; event: PostView; side: Side }) {
  return (
    <Sign id="event" side={side} grade="5a" tape="var(--pink)" title={dict.eventLabel}>
      <a href={`#post-${event.slug}`} className="group block">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl border-2 border-ink bg-wall-shade">
          {event.coverUrl && (
            <Image
              src={event.coverUrl}
              alt=""
              fill
              sizes="(min-width: 768px) 48rem, 80vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          )}
          <time
            dateTime={event.dateTime}
            className="display absolute left-3 top-3 rounded-md border-2 border-ink bg-sun px-2 py-1 text-xs"
          >
            {event.date}
          </time>
        </div>
        <h3 className="display mt-4 text-[clamp(1.3rem,5vw,2.25rem)]">{event.title}</h3>
      </a>
      {event.excerpt && <p className="mt-2 text-muted">{event.excerpt}</p>}
      <div className="mt-5 flex flex-wrap gap-3">
        <a href={`#post-${event.slug}`} className="btn">
          {dict.eventCta}
        </a>
        <a href="#gallery" className="btn btn-paper">
          {dict.galleryCta}
        </a>
      </div>
    </Sign>
  );
}
