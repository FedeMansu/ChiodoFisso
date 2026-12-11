import Image from "next/image";
import { CHIODO_HALFTONE_PATH } from "./chiodoHalftone";

/**
 * The full Chiodo Fisso logo: the lettering (PNG from the design) plus the
 * halftone eye bolt that forms the "I" of chIodo / fIsso.
 */
export default function BrandLogo({
  alt,
  className = "",
  preload = false,
}: {
  alt: string;
  className?: string;
  /** Preload the lettering (use it for the hero, where it is the largest element) */
  preload?: boolean;
}) {
  return (
    <div className={`relative aspect-[781/799] ${className}`}>
      <Image
        src="/brand/chiodo-fisso-scritta.png"
        alt={alt}
        fill
        sizes="(min-width: 768px) 28rem, 80vw"
        preload={preload}
        fetchPriority={preload ? "high" : undefined}
        className="select-none"
      />
      <svg
        viewBox="0 0 781 799"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full text-white"
      >
        <path fill="currentColor" d={CHIODO_HALFTONE_PATH} />
      </svg>
    </div>
  );
}
