import type { CSSProperties, ReactNode } from "react";
import { HOLD_SHAPES, HOLD_VIEWBOX } from "@/components/wall/holdShapes";
import SignPanel from "@/components/wall/SignPanel";

export type Side = "left" | "right";

/**
 * A section of the page, drawn as a white sheet taped to the wall (SignPanel). Signs alternate between the left and right side; the free strip of wall
 * next to each one is where ClimbingRoute places the holds (it reads
 * `data-sign` and `data-side`).
 */
export default function Sign({
  id,
  side,
  grade,
  tape,
  tapeInk,
  title,
  badge,
  children,
}: {
  id: string;
  side: Side;
  /** Boulder grade shown on the tape label: the page gets "harder" as you go down */
  grade: string;
  /** Tape colour, a CSS colour */
  tape: string;
  tapeInk?: string;
  title: string;
  badge?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mx-auto w-full max-w-6xl px-4 py-9 sm:px-8 sm:py-14">
      <div
        data-sign
        data-side={side}
        className={`sign sign-in relative z-10 w-[calc(100%-4rem)] p-[var(--pad)] [--pad:1rem] sm:[--pad:2rem] md:w-[min(100%-15rem,52rem)] ${
          side === "right" ? "ml-auto" : ""
        }`}
        style={
          {
            "--tilt": side === "left" ? "-3deg" : "3deg",
            "--hang": side === "left" ? "25%" : "75%",
            // The corner tape is the colour of the grade, like the tape under a boulder's start
            "--sign-tape": tape,
          } as CSSProperties
        }
      >
        <SignPanel />
        <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="tape tape-in" style={{ "--tape": tape, "--tape-ink": tapeInk } as CSSProperties}>
              <HoldIcon />
              {grade}
            </span>
            <h2
              id={`${id}-title`}
              className="display mt-3 break-words text-[clamp(1.7rem,6.4vw,3.4rem)] hyphens-auto"
            >
              {title}
            </h2>
          </div>
          {badge}
        </header>
        {children}
      </div>
    </section>
  );
}

function HoldIcon() {
  return (
    <svg viewBox={HOLD_VIEWBOX} aria-hidden="true" className="h-3 w-3.5">
      <path d={HOLD_SHAPES[3]} fill="currentColor" />
    </svg>
  );
}
