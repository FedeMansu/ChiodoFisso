import type { Dictionary } from "@/app/[lang]/dictionaries";
import Goat from "@/components/goat/Goat";
import { WhatsAppIcon } from "@/components/icons";
import Sign, { type Side } from "@/components/wall/Sign";
import { whatsappUrl } from "@/lib/site";

/** Black t-shirt with the goat print, drawn in SVG (replace with a product photo when available). */
function TShirt({ alt }: { alt: string }) {
  return (
    <figure role="img" aria-label={alt} className="group relative mx-auto w-[82%]">
      <svg viewBox="0 0 400 380" aria-hidden="true" className="w-full drop-shadow-[5px_6px_0_rgb(22_22_26/0.35)]">
        <path
          d="M140 30 C165 52 235 52 260 30 L330 62 L392 130 L340 178 L310 152 L310 370 L90 370 L90 152 L60 178 L8 130 L70 62 Z"
          fill="#1b1b1f"
        />
        <path d="M140 30 C165 58 235 58 260 30" fill="none" stroke="#3a3a40" strokeWidth="7" />
      </svg>
      <div className="absolute left-1/2 top-[30%] w-[38%] -translate-x-1/2 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
        <span className="pop w-full">
          <Goat sizes="10rem" className="w-full" />
        </span>
      </div>
    </figure>
  );
}

export default function Merch({ dict, side }: { dict: Dictionary["merch"]; side: Side }) {
  return (
    <Sign id="merch" side={side} grade="7b" tape="var(--pink)" title={dict.title}>
      <div className="grid items-center gap-6 sm:grid-cols-2">
        <div className="rounded-xl border-2 border-ink bg-sun py-6">
          <TShirt alt={dict.imageAlt} />
        </div>
        <div>
          <p className="display text-xl sm:text-2xl">{dict.subtitle}</p>
          <p className="mt-2 text-muted">{dict.price}</p>
          <a
            href={whatsappUrl(dict.whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp mt-5 w-full sm:w-auto"
          >
            <WhatsAppIcon />
            {dict.cta}
          </a>
        </div>
      </div>
    </Sign>
  );
}
