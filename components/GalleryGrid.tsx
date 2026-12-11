"use client";

import Image from "next/image";
import { useState } from "react";
import Lightbox, { type LightboxLabels } from "@/components/Lightbox";
import type { Photo } from "@/types";

export default function GalleryGrid({
  images,
  labels,
}: {
  images: Photo[];
  labels: LightboxLabels;
}) {
  const [index, setIndex] = useState<number | null>(null);
  // A big first photo only when the rest fill whole rows of two (no orphan on phones)
  const feature = images.length % 2 === 1 && images.length > 2;

  return (
    <>
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {images.map((image, i) => (
          <li key={`${image.url}-${i}`} className={`rise ${feature && i === 0 ? "col-span-2 row-span-2" : ""}`}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="group relative block aspect-square w-full overflow-hidden rounded-xl border-2 border-ink bg-wall-shade transition-transform duration-150 active:scale-[0.97]"
            >
              <Image
                src={image.url}
                alt={image.alt}
                fill
                sizes={feature && i === 0 ? "(min-width: 640px) 32rem, 80vw" : "(min-width: 640px) 16rem, 40vw"}
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox images={images} index={index} onIndexChange={setIndex} labels={labels} />
    </>
  );
}
