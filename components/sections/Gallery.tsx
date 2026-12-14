import Image from "next/image";
import { Suspense } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import CardsPlaceholder from "@/components/CardsPlaceholder";
import { ArrowIcon } from "@/components/icons";
import Sign, { type Side } from "@/components/wall/Sign";
import { getAlbums } from "@/lib/albums";
import type { Locale } from "@/lib/i18n";
import { optimizable } from "@/lib/images";

/**
 * One card per event, linking to its photos on Google Photos (the photos are not on the site).
 * A card shows the event's cover if it has one, then its title and date. The sign shows at once;
 * the cards follow when the events have come from the spreadsheet.
 */
export default function Gallery({ lang, dict, side }: { lang: Locale; dict: Dictionary["gallery"]; side: Side }) {
  return (
    <Sign id="gallery" side={side} title={dict.title}>
      <Suspense fallback={<CardsPlaceholder count={2} className={GRID} cardClassName="h-72 sm:h-96" />}>
        <AlbumList lang={lang} dict={dict} />
      </Suspense>
    </Sign>
  );
}

const GRID = "grid gap-4 sm:grid-cols-2";

async function AlbumList({ lang, dict }: { lang: Locale; dict: Dictionary["gallery"] }) {
  const albums = await getAlbums(lang);
  return (
    <>
      {albums.length === 0 ? (
        <p className="display text-xl">{dict.empty}</p>
      ) : (
        <ul className={GRID}>
          {albums.map((album) => (
            <li key={album.id} className="rise">
              <a
                href={album.albumUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col overflow-hidden rounded-xl border-2 border-ink bg-paper transition-transform hover:-translate-y-0.5"
              >
                {album.coverUrl && (
                  <span className="relative block aspect-[16/10] border-b-2 border-ink sm:aspect-[4/3]">
                    <Image
                      src={album.coverUrl}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 24rem, (min-width: 640px) 45vw, 85vw"
                      unoptimized={!optimizable(album.coverUrl)}
                      className="object-cover"
                    />
                  </span>
                )}
                <span className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
                  <span className="display break-words text-[clamp(1.1rem,4vw,1.4rem)]">{album.title}</span>
                  <time dateTime={album.dateTime} className="display-narrow text-xs text-muted">
                    {album.date}
                  </time>
                  {/* Looks like a button; the whole card is the link */}
                  <span className="mt-auto pt-4">
                    <span className="btn btn-sm">
                      {dict.albumCta}
                      <ArrowIcon className="h-3.5 w-3.5 -rotate-45" />
                    </span>
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
