"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Lightbox, { type LightboxLabels } from "@/components/Lightbox";
import { replaceUrlHash, useUrlHash } from "@/lib/useUrlHash";
import type { PostView } from "@/types";

const PREFIX = "#post-";

/** Opens the post named in the URL hash (`#post-<slug>`) in a modal dialog. */
export default function PostModal({
  posts,
  labels,
  lightbox,
}: {
  posts: PostView[];
  labels: { close: string };
  lightbox: LightboxLabels;
}) {
  const hash = useUrlHash();
  const slug = hash.startsWith(PREFIX) ? decodeURIComponent(hash.slice(PREFIX.length)) : null;
  const post = posts.find((p) => p.slug === slug) ?? null;

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [photoIndex, setPhotoIndex] = useState<number | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (post && !dialog.open) dialog.showModal();
    if (!post && dialog.open) dialog.close();
  }, [post]);

  // Called when the dialog closes for any reason (button, Esc, backdrop, back button).
  function handleClose() {
    setPhotoIndex(null);
    if (window.location.hash.startsWith(PREFIX)) replaceUrlHash("");
  }

  return (
    <>
      <dialog
        ref={dialogRef}
        aria-labelledby="post-modal-title"
        onClose={handleClose}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[min(100%-2rem,48rem)] overflow-y-auto overscroll-contain rounded-2xl border-2 border-ink bg-paper p-0 text-ink shadow-[6px_6px_0_var(--orange)]"
      >
        {post && (
          <article key={post.slug}>
            <div className="relative aspect-[2/1] border-b-2 border-ink bg-wall-shade">
              {post.coverUrl && (
                <Image
                  src={post.coverUrl}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 48rem, 100vw"
                  className="object-cover"
                />
              )}
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label={labels.close}
                className="btn btn-sm btn-paper absolute right-3 top-3 h-11 w-11 p-0"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <div className="p-5 sm:p-10">
              <time dateTime={post.dateTime} className="display-narrow text-sm text-orange">
                {post.date}
              </time>
              <h2 id="post-modal-title" className="display mt-2 break-words text-[clamp(1.6rem,6vw,2.75rem)] hyphens-auto">
                {post.title}
              </h2>

              <div className="mt-5 space-y-4 leading-relaxed">
                {post.paragraphs.map((paragraph, i) => (
                  <p key={i} className="whitespace-pre-line">
                    {paragraph}
                  </p>
                ))}
              </div>

              {post.images.length > 0 && (
                <ul className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {post.images.map((image, i) => (
                    <li key={`${image.url}-${i}`}>
                      <button
                        type="button"
                        onClick={() => setPhotoIndex(i)}
                        className="group relative block aspect-square w-full overflow-hidden rounded-xl border-2 border-ink bg-wall-shade"
                      >
                        <Image
                          src={image.url}
                          alt={image.alt}
                          fill
                          sizes="(min-width: 640px) 16rem, 50vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        )}
      </dialog>

      <Lightbox
        images={post?.images ?? []}
        index={photoIndex}
        onIndexChange={setPhotoIndex}
        labels={lightbox}
      />
    </>
  );
}
