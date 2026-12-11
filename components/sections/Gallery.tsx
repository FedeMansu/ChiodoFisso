import type { Dictionary } from "@/app/[lang]/dictionaries";
import GalleryGrid from "@/components/GalleryGrid";
import Sign, { type Side } from "@/components/wall/Sign";
import { getGalleryImages } from "@/lib/gallery";
import { pick, type Locale } from "@/lib/i18n";

export default async function Gallery({
  lang,
  dict,
  lightbox,
  side,
}: {
  lang: Locale;
  dict: Dictionary["gallery"];
  lightbox: Dictionary["lightbox"];
  side: Side;
}) {
  const images = await getGalleryImages();

  return (
    <Sign id="gallery" side={side} grade="7a" tape="var(--sun)" title={dict.title}>
      <p className="display-narrow -mt-3 mb-5 text-sm text-muted">{dict.subtitle}</p>
      {images.length === 0 ? (
        <p className="display text-xl">{dict.empty}</p>
      ) : (
        <GalleryGrid
          images={images.map((image) => ({ url: image.url, alt: pick(image.alt, lang) }))}
          labels={lightbox}
        />
      )}
    </Sign>
  );
}
