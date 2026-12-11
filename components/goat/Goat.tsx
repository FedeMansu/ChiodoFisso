import Image from "next/image";

/** The Chiodo Fisso goat ("la capretta"). Decorative unless `alt` is given. */
export default function Goat({
  className = "",
  alt = "",
  flip = false,
  sizes = "10rem",
}: {
  className?: string;
  alt?: string;
  flip?: boolean;
  sizes?: string;
}) {
  return (
    <span className={`relative inline-block aspect-[781/800] ${className}`}>
      <Image
        src="/brand/capretta.png"
        alt={alt}
        aria-hidden={alt ? undefined : true}
        fill
        sizes={sizes}
        draggable={false}
        className={`select-none object-contain ${flip ? "-scale-x-100" : ""}`}
      />
    </span>
  );
}
