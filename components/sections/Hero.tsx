import type { CSSProperties } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import BrandLogo from "@/components/brand/BrandLogo";
import { site } from "@/lib/site";

/** The orange start panel at the top of the wall. The goat's route begins here. */
export default function Hero({ dict }: { dict: Dictionary["hero"] }) {
  const instagram = site.social.find((s) => s.name === "Instagram")?.url;

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b-2 border-ink bg-orange"
      style={{
        // same bolt-hole grid as the wall, darker on orange
        backgroundImage: "radial-gradient(circle, rgb(22 22 26 / 0.22) 1.5px, transparent 2.2px)",
        backgroundSize: "36px 36px",
        backgroundPosition: "18px 18px",
      }}
    >
      <div className="mx-auto flex min-h-[100svh] w-full max-w-6xl flex-col px-4 pb-5 pt-20 sm:px-8 sm:pt-24">
        <div className="hero-out flex flex-1 flex-col items-center justify-center text-center">
          <h1 className="logo-in w-[min(56vw,24rem,38svh)]">
            <BrandLogo alt={dict.logoAlt} preload />
          </h1>
          <p className="rise-in display mt-4 text-[clamp(1rem,4.2vw,1.5rem)]" style={{ "--delay": "0.45s" } as CSSProperties}>
            {dict.tagline}
          </p>
          <div className="rise-in mt-6 flex flex-wrap justify-center gap-3" style={{ "--delay": "0.65s" } as CSSProperties}>
            <a href="#courses" className="btn btn-ink max-sm:min-h-10 max-sm:px-4 max-sm:text-sm">
              {dict.cta}
            </a>
            <a href={instagram} target="_blank" rel="noopener noreferrer" className="btn btn-paper max-sm:min-h-10 max-sm:px-4 max-sm:text-sm">
              {dict.social}
            </a>
          </div>
        </div>

        <div className="flex items-end justify-between gap-4">
          <p className="rise-in display-narrow flex max-w-[14rem] items-center gap-2 text-xs sm:text-sm" style={{ "--delay": "1s" } as CSSProperties}>
            <span aria-hidden="true" className="nudge inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-paper text-sm">
              ↓
            </span>
            {dict.scrollHint}
          </p>
          {/* The first holds of the route go here (see ClimbingRoute) */}
          <div data-route-start className="relative h-32 w-24 shrink-0 sm:h-36 sm:w-32">
            <span className="tape absolute bottom-0 right-0 [--tape:var(--paper)]">Start</span>
          </div>
        </div>
      </div>
    </section>
  );
}
