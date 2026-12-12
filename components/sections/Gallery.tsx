import Image from "next/image";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { ArrowIcon } from "@/components/icons";
import Sign, { type Side } from "@/components/wall/Sign";
import type { AlbumView } from "@/types";

/**
 * One card per event, linking to its photos on Google Photos (the photos are not on the site).
 * A card shows the event's cover if it has one, then its title and date.
 */
export default function Gallery({ dict, albums, side }: { dict: Dictionary["gallery"]; albums: AlbumView[]; side: Side }) {
  return (
    <Sign id="gallery" side={side} grade="7a" tape="var(--sun)" title={dict.title}>
      {albums.length === 0 ? (
        <p className="display text-xl">{dict.empty}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {albums.map((album) => (
            <li key={album.id} className="rise">
              <a
                href={album.albumUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col overflow-hidden rounded-xl border-2 border-ink bg-paper transition-transform hover:-translate-y-0.5"
              >
                {album.coverUrl && (
                  <span className="relative block aspect-[4/3] border-b-2 border-ink">
                    <Image
                      src={album.coverUrl}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 24rem, (min-width: 640px) 45vw, 85vw"
                      // Links from the sheet can point anywhere: only files in /public are optimized
                      unoptimized={!album.coverUrl.startsWith("/")}
                      className="object-cover"
                    />
                  </span>
                )}
                <span className="flex flex-1 flex-col gap-1 p-4">
                  <span className="display break-words text-[clamp(1.1rem,4vw,1.4rem)]">{album.title}</span>
                  <time dateTime={album.dateTime} className="display-narrow text-xs text-muted">
                    {album.date}
                  </time>
                  <span className="display-narrow mt-auto flex items-center gap-1.5 pt-3 text-sm decoration-orange decoration-2 underline-offset-4 group-hover:underline">
                    {dict.albumCta}
                    <ArrowIcon className="h-3.5 w-3.5 -rotate-45" />
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </Sign>
  );
}
