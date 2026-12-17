import type { CSSProperties } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import BrandLogo from "@/components/brand/BrandLogo";
import { HOLD_SHAPES, HOLD_VIEWBOX } from "@/components/wall/holdShapes";

/*
 * The start of the wall, split by a diagonal seam (WallPanels): the logo on the left, on an OSB
 * panel that hugs it (`data-board-logo`), and on the light panel, centred in it, what the gym
 * is (the intro, with the parts between ** ** in orange, `data-hero-group`), with the goat's
 * start at the bottom right (`data-hero-goat`). The start is two orange holds, like the rest
 * of the goat's route, with green LEDs that come on at load, like on the gym's training board:
 * the goat's first holds (`data-route-start-hold`, see ClimbingRoute).
 *
 * On wide screens (lg) the group is placed by WallPanels, which knows where the light panel is
 * (`--hero-x` / `--hero-y` on this section); on narrow ones it sits below the logo.
 */

const COLOR = "var(--orange)";
const LED_COLOR = "#3dff7a";

/**
 * The start holds, bottom first (the LEDs come on in this order): where they sit in the
 * goat's column beside the intro. Roughly level, like jugs: the goat stands on them.
 */
const STARTS = [
  { left: "24%", bottom: "6%", shape: 2, rotate: -8 },
  { left: "55%", bottom: "34%", shape: 4, rotate: 12 },
];

/** The goat's start, at the hero's bottom right: its two holds, in a box wide and tall enough for the goat on them */
function StartHolds() {
  return (
    <div
      aria-hidden="true"
      data-hero-goat
      className="absolute bottom-6 right-2 h-32 w-20 sm:right-6 sm:h-40 sm:w-28 lg:bottom-8 lg:right-[6vw] lg:h-48 lg:w-36"
    >
      {STARTS.map((hold, i) => (
        <div key={i} className="absolute w-9 lg:w-11" style={{ left: hold.left, bottom: hold.bottom }}>
          <svg viewBox={HOLD_VIEWBOX} className="hold-in absolute left-0 top-0 w-full -translate-x-1/2 -translate-y-1/2" style={{ rotate: `${hold.rotate}deg` }}>
            <path d={HOLD_SHAPES[hold.shape]} fill={COLOR} stroke="var(--ink)" strokeWidth={2.2} />
            <circle r="2" fill="var(--ink)" opacity={0.6} />
          </svg>
          {/* A marker at the hold's centre, as wide as the hold, for ClimbingRoute to measure
              (SVGs have no offsets) */}
          <span
            data-route-start-hold
            data-shape={hold.shape}
            data-rotate={hold.rotate}
            className="absolute left-0 top-0 h-0 w-full"
          />
          {/* LEDs go just below the hold, where the goat standing on it doesn't hide them */}
          <span
            className="board-led absolute left-0 top-6 h-2 w-2 rounded-full lg:top-7"
            style={{ "--led": LED_COLOR, "--delay": `${0.8 + i * 0.18}s` } as CSSProperties}
          />
        </div>
      ))}
    </div>
  );
}

/** The intro, with the parts between ** ** in orange */
function Intro({ text }: { text: string }) {
  return text.split(/\*\*(.+?)\*\*/).map((part, i) => (i % 2 ? <span key={i} className="font-extrabold text-orange">{part}</span> : part));
}

export default function Hero({ dict }: { dict: Dictionary["hero"] }) {
  return (
    <section id="top" className="relative overflow-hidden">
      {/* Logo and intro fit the first screen: their sizes follow its height too.
          lg:static: the group's lg position (from WallPanels) is relative to the section. */}
      <div className="relative mx-auto flex min-h-[100svh] w-full max-w-6xl flex-col px-4 pb-8 pt-20 sm:px-8 sm:pt-24 lg:static">
        <div data-board-logo className="hero-logo relative -ml-4 w-[min(100vw,52rem,62svh)] sm:-ml-8 lg:w-[min(56rem,56svh)]">
          <h1 className="logo-in">
            <BrandLogo alt={dict.logoAlt} preload />
          </h1>
        </div>
        {/* pr: room for the goat at the bottom right on narrow screens */}
        <div className="flex flex-1 items-center justify-center pt-24">
          <div
            data-hero-group
            className="wall-clear rise-in relative isolate w-full max-w-2xl pr-20 sm:pr-32 lg:absolute lg:left-[var(--hero-x,56%)] lg:top-[var(--hero-y,40%)] lg:w-[var(--hero-w,28rem)] lg:max-w-[28rem] lg:pr-0 xl:max-w-[min(36rem,40vw)]"
            style={{ "--delay": "0.5s" } as CSSProperties}
          >
            <h2 className="display text-[clamp(1.7rem,min(7vw,5svh),3.4rem)] lg:text-[clamp(2rem,6svh,3.4rem)]">
              {dict.title}
            </h2>
            <p className="mt-4 text-[clamp(1rem,min(4.2vw,2.5svh),1.3rem)] font-semibold leading-relaxed lg:text-[clamp(1.05rem,2.6svh,1.45rem)]">
              <Intro text={dict.intro} />
            </p>
          </div>
        </div>
      </div>
      <StartHolds />
    </section>
  );
}
