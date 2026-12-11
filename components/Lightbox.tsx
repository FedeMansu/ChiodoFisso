"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { format } from "@/lib/i18n";
import type { Photo } from "@/types";

export interface LightboxLabels {
  close: string;
  previous: string;
  next: string;
  counter: string;
}

/**
 * Full-screen photo viewer. `index === null` means closed.
 * Keyboard: ←/→ to navigate, Esc to close. Swipe left/right on touch screens.
 */
export default function Lightbox({
  images,
  index,
  onIndexChange,
  labels,
}: {
  images: Photo[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
  labels: LightboxLabels;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStartX = useRef<number | null>(null);
  const open = index !== null && images.length > 0;
  const current = open ? images[Math.min(index, images.length - 1)] : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function go(step: number) {
    if (index === null) return;
    onIndexChange((index + step + images.length) % images.length);
  }

  const multiple = images.length > 1;

  return (
    <dialog
      ref={dialogRef}
      aria-label={current?.alt}
      onClose={() => onIndexChange(null)}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") go(-1);
        if (event.key === "ArrowRight") go(1);
      }}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0].clientX;
      }}
      onTouchEnd={(event) => {
        if (touchStartX.current === null) return;
        const delta = event.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) > 50) go(delta < 0 ? 1 : -1);
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-white"
    >
      {current && index !== null && (
        <div
          className="flex h-full flex-col"
          onClick={(event) => {
            if (event.target === event.currentTarget) dialogRef.current?.close();
          }}
        >
          <div className="flex items-center justify-between gap-4 p-4">
            <p className="text-sm tabular-nums text-white/70" aria-live="polite">
              {format(labels.counter, { current: index + 1, total: images.length })}
            </p>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label={labels.close}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <figure className="relative flex min-h-0 flex-1 flex-col px-4 sm:px-20">
            <div className="relative min-h-0 flex-1">
              <Image
                key={current.url}
                src={current.url}
                alt={current.alt}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>
            {current.alt && (
              <figcaption className="py-4 text-center text-sm text-white/80">{current.alt}</figcaption>
            )}
          </figure>

          {multiple && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={labels.previous}
                className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
                  <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={labels.next}
                className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </>
          )}
        </div>
      )}
    </dialog>
  );
}
