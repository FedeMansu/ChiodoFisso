import Image from "next/image";
import type { ReactNode } from "react";

/**
 * The crash pad at the foot of the wall, modelled on the gym's Brazz pads (a partner):
 * three folding sections in two blues, an orange stripe and front on the left one,
 * the BRAZZ tag and the Brazz logo. It is the end of the goat's route
 * (`data-route-end`): the goat lands on the right section (see ClimbingRoute)
 * when you reach the bottom of the page. It carries the "back to top" link.
 *
 * The shape is an SVG stretched to the pad's box (viewBox in percent); the tag,
 * the logo and the button are HTML on top, so they never get distorted.
 */

/** Where the top surface meets the front, and the bottom, in % of the pad's height */
const FRONT = 62;
const BOTTOM = 94;
const BACK = 8;
/** The back edge is narrower than the front: perspective */
const back = (x: number) => 3 + x * 0.94;

const SECTIONS = [
  { x0: 0, x1: 100 / 3, top: "#2a9fd4", front: "#f2903f" },
  { x0: 100 / 3, x1: 200 / 3, top: "#45b6e4", front: "#2c9bcd" },
  { x0: 200 / 3, x1: 100, top: "#2187bf", front: "#1a6e9e" },
];

function Face({ points, fill }: { points: [number, number][]; fill: string }) {
  return (
    <polygon
      points={points.map(([x, y]) => `${x},${y}`).join(" ")}
      fill={fill}
      stroke="var(--ink)"
      strokeWidth="2"
      strokeLinejoin="round"
      vectorEffect="non-scaling-stroke"
    />
  );
}

function OnPad({ className, children }: { className: string; children: ReactNode }) {
  return <div className={`absolute ${className}`}>{children}</div>;
}

export default function CrashPad({ backToTop }: { backToTop: string }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-4 sm:px-8 sm:pt-6">
      <div data-route-end className="relative mx-auto h-40 max-w-5xl sm:h-56">
        {/* shadow on the floor */}
        <div aria-hidden="true" className="absolute inset-x-[4%] bottom-0 h-3 rounded-[50%] bg-ink/30 blur-md" />

        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          {SECTIONS.map(({ x0, x1, top, front }, i) => (
            <g key={i}>
              {/* top surface */}
              <Face points={[[back(x0), BACK], [back(x1), BACK], [x1, FRONT], [x0, FRONT]]} fill={top} />
              {/* front */}
              <Face points={[[x0, FRONT], [x1, FRONT], [x1, BOTTOM], [x0, BOTTOM]]} fill={front} />
            </g>
          ))}
          {/* orange stripe across the left section's top */}
          <Face points={[[back(20), BACK], [back(25.5), BACK], [25.5, FRONT], [20, FRONT]]} fill="#f6a463" />
        </svg>

        {/* BRAZZ tag, near the front of the left section */}
        <OnPad className="left-[5%] top-[44%]">
          <span className="display-narrow block border-[1.5px] border-ink bg-paper px-1.5 py-px text-[0.55rem] font-black leading-tight tracking-[0.12em] sm:text-[0.65rem]">
            Brazz
          </span>
        </OnPad>

        {/* The Brazz logo, on the right section: on its front on phones, where the goat takes the top */}
        <OnPad className="right-[5%] top-[68%] w-14 sm:right-[3%] sm:top-[13%] sm:w-[13%] sm:max-w-32">
          <Image src="/brand/sponsors/brazz-logo.png" width={800} height={513} alt="Brazz" sizes="(min-width: 640px) 128px, 56px" className="h-auto w-full" />
        </OnPad>

        {/* back to top, on the middle section */}
        <OnPad className="inset-x-0 top-[16%] flex justify-center">
          <a href="#top" className="btn btn-sm btn-paper max-sm:px-3 max-sm:text-xs sm:min-h-12 sm:px-6 sm:text-lg">
            <span aria-hidden="true">↑</span>
            {backToTop}
          </a>
        </OnPad>
      </div>
    </div>
  );
}
