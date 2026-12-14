import type { CSSProperties, ReactNode } from "react";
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
  title,
  badge,
  children,
}: {
  id: string;
  side: Side;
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
            // One tape colour for every sign (orange, like the route), so the page stays calm
            "--sign-tape": "var(--orange)",
          } as CSSProperties
        }
      >
        <SignPanel />
        <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              id={`${id}-title`}
              className="display break-words text-[clamp(1.7rem,6.4vw,3.4rem)] hyphens-auto"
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
