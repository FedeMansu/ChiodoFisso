import Image from "next/image";

/** The Chiodo Fisso logo, as supplied by the design (only the empty margin trimmed). */
export default function BrandLogo({
  alt,
  className = "",
  preload = false,
}: {
  alt: string;
  className?: string;
  /** Preload it (use it for the hero, where it is the largest element) */
  preload?: boolean;
}) {
  return (
    <div className={`relative aspect-[1616/1360] ${className}`}>
      <Image
        src="/brand/chiodo-fisso.png"
        alt={alt}
        fill
        sizes="(min-width: 768px) 44rem, 90vw"
        preload={preload}
        fetchPriority={preload ? "high" : undefined}
        className="select-none"
      />
    </div>
  );
}
