"use client";

import { useEffect, useRef, useState } from "react";
import Goat from "@/components/goat/Goat";
import { HOLD_SHAPES, HOLD_VIEWBOX } from "@/components/wall/holdShapes";

/**
 * The goat's route down the wall.
 *
 * Holds are laid out from the page itself: two in the hero (`data-route-start`),
 * a zig-zag in the free strip of wall beside every sign (`data-sign` +
 * `data-side`), one in each gap between signs, and the crash pad at the end
 * (`data-route-end`). Extra holds of other colours are sprinkled around so it
 * reads as a real gym wall.
 *
 * As you scroll, the goat leaps from hold to hold so it stays a little below
 * the middle of the screen: one move at a time when you scroll slowly, one long
 * jump when you scroll fast, and back up when you scroll up. Tap it and it bleats.
 * It is decorative (aria-hidden): the page reads the same without it.
 *
 * Must be the first child of a `position: relative` wrapper around the wall.
 */

interface Hold {
  x: number;
  y: number;
  size: number;
  shape: number;
  rotate: number;
  color: string;
  kind: "route" | "start" | "decor" | "pad";
}

const DECOR_COLORS = ["var(--teal)", "var(--violet)", "var(--pink)", "var(--green)", "var(--sun)"];
/** Where the goat waits, as a fraction of the screen height */
const LOOKOUT = 0.62;
/** Vertical distance between two moves on the route */
const SPACING = 150;

// Deterministic pseudo-random numbers, so the wall looks the same on every visit
const rand = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

function layoutRoute(wall: HTMLElement): Hold[] {
  const width = wall.clientWidth;
  // Layout position relative to the wall. Offsets ignore CSS transforms, so the
  // signs' entrance animations don't move the holds around.
  const box = (el: HTMLElement) => {
    let top = 0;
    let left = 0;
    for (let node: HTMLElement | null = el; node && node !== wall; node = node.offsetParent as HTMLElement | null) {
      top += node.offsetTop;
      left += node.offsetLeft;
    }
    return { top, left, right: left + el.offsetWidth, bottom: top + el.offsetHeight };
  };

  const holds: Hold[] = [];
  let n = 0;
  const add = (x: number, y: number, kind: Hold["kind"], color = "var(--orange)", size = 30 + rand(n) * 10) => {
    holds.push({ x, y, size, shape: n % HOLD_SHAPES.length, rotate: Math.round(rand(n + 99) * 360), color, kind });
    n++;
  };

  const start = wall.querySelector<HTMLElement>("[data-route-start]");
  if (start) {
    const r = box(start);
    add(r.left + (r.right - r.left) * 0.7, r.top + (r.bottom - r.top) * 0.3, "start", "var(--sun)");
    // (the "Start" tape sits in the bottom corner of the zone, below this one)
    add(r.left + (r.right - r.left) * 0.3, r.top + (r.bottom - r.top) * 0.6, "start", "var(--sun)");
  }

  let previousBottom: number | null = start ? box(start).bottom : null;
  for (const sign of wall.querySelectorAll<HTMLElement>("[data-sign]")) {
    const r = box(sign);
    const signOnLeft = sign.dataset.side === "left";
    // The free strip of wall beside the sign (+ room for its hard shadow)
    const laneLeft = signOnLeft ? r.right + 12 : 6;
    const laneRight = signOnLeft ? width - 6 : r.left - 6;
    const center = (laneLeft + laneRight) / 2;
    const swing = Math.max(0, Math.min(70, (laneRight - laneLeft) / 2 - 22));

    // One hold in the gap between two signs, where the route crosses over
    if (previousBottom !== null && r.top - previousBottom > 30) {
      add(width / 2 + (rand(n) - 0.5) * 40, (previousBottom + r.top) / 2, "route");
    }

    const height = r.bottom - r.top;
    const moves = Math.max(2, Math.round((height - 60) / SPACING) + 1);
    for (let k = 0; k < moves; k++) {
      const y = r.top + 34 + (k * (height - 68)) / (moves - 1);
      const x = center + (k % 2 ? 1 : -1) * swing * (0.55 + 0.45 * rand(n));
      add(x, y, "route");
      // A hold of another route nearby, smaller and not used by the goat
      if (swing > 4 || rand(n) > 0.4) {
        add(center + (k % 2 ? -1 : 1) * swing * 0.9 + (rand(n) - 0.5) * 16, y + SPACING * 0.45, "decor", DECOR_COLORS[n % DECOR_COLORS.length], 18 + rand(n) * 8);
      }
    }
    previousBottom = r.bottom;
  }

  const end = wall.querySelector<HTMLElement>("[data-route-end]");
  if (end) {
    const r = box(end);
    add((r.left + r.right) / 2, r.top + 6, "pad");
  }
  return holds;
}

const sameLayout = (a: Hold[], b: Hold[]) =>
  a.length === b.length && a.every((h, i) => h.x === b[i].x && h.y === b[i].y && h.size === b[i].size);

export default function ClimbingRoute() {
  const layerRef = useRef<HTMLDivElement>(null);
  const climberRef = useRef<HTMLDivElement>(null);
  const faceRef = useRef<HTMLDivElement>(null);
  const [holds, setHolds] = useState<Hold[]>([]);
  const [bleats, setBleats] = useState(0);

  useEffect(() => {
    const layer = layerRef.current;
    const wall = layer?.parentElement; // both layers are direct children of the wall
    const climber = climberRef.current;
    const face = faceRef.current;
    if (!layer || !wall || !climber || !face) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let route: Hold[] = [];
    let current = -1;
    let moving: Animation | null = null;
    let frame = 0;
    // Measured once per layout (see relayout), so scrolling never forces a layout read
    let goatW = 0;
    let goatH = 0;
    let wallTop = 0; // wall's top edge in document coordinates
    let maxScroll = 0;

    const at = (x: number, y: number) =>
      // Feet (bottom centre of the goat) on top of the hold
      `translate(${x - goatW / 2}px, ${y - goatH + 4}px)`;
    const place = (i: number) => {
      const hold = route[i];
      climber.style.transform = `${at(hold.x, hold.y - hold.size * 0.25)} rotate(0deg) scale(1, 1)`;
      climber.dataset.landed = String(route[i].kind === "pad");
    };

    // The hold the goat should be on: the last one above the lookout line.
    // Holds are sorted top to bottom, so a binary search finds it.
    const target = () => {
      if (route.length === 0) return -1;
      if (window.scrollY >= maxScroll - 4) return route.length - 1;
      const line = window.scrollY + window.innerHeight * LOOKOUT - wallTop;
      let lo = 0;
      let hi = route.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (route[mid].y <= line) lo = mid;
        else hi = mid - 1;
      }
      return lo;
    };

    const leap = (to: number) => {
      const from = route[current];
      const dest = route[to];
      const fy = from.y - from.size * 0.25;
      const ty = dest.y - dest.size * 0.25;
      const dx = dest.x - from.x;
      const dy = ty - fy;
      if (Math.abs(dx) > 3) face.dataset.face = dx > 0 ? "right" : "left";

      // Nose towards where it is going: down when climbing down, up when climbing up
      const tilt = Math.sign(dy || 1) * Math.sign(dx || 1) * Math.min(24, 8 + Math.abs(dy) / 14);
      const apexY = Math.min(fy, ty) - (22 + Math.min(70, Math.abs(dx) * 0.25));
      const distance = Math.hypot(dx, dy);

      climber.dataset.moving = "true";
      climber.dataset.landed = "false";
      moving = climber.animate(
        [
          { transform: `${at(from.x, fy)} rotate(0deg) scale(1, 1)` },
          // crouch
          { transform: `${at(from.x, fy)} rotate(0deg) scale(1.14, 0.8)`, offset: 0.2, easing: "cubic-bezier(.2,.8,.4,1)" },
          // airborne, stretched
          { transform: `${at((from.x + dest.x) / 2, apexY)} rotate(${tilt * 0.5}deg) scale(0.92, 1.1)`, offset: 0.55, easing: "cubic-bezier(.55,0,.85,.45)" },
          // touch down, squashed
          { transform: `${at(dest.x, ty)} rotate(${tilt}deg) scale(1.12, 0.84)`, offset: 0.85 },
          { transform: `${at(dest.x, ty)} rotate(0deg) scale(1, 1)` },
        ],
        { duration: 300 + Math.min(320, distance * 0.45), fill: "forwards" },
      );
      moving.onfinish = () => {
        current = to;
        place(current);
        moving?.cancel();
        moving = null;
        climber.dataset.moving = "false";
        follow();
      };
    };

    // Move to the target hold (called on scroll and after every landing)
    const follow = () => {
      if (moving || current < 0) return;
      const t = target();
      if (t < 0 || t === current) return;
      if (still.matches) {
        current = t;
        place(current);
        return;
      }
      // One hold away: a single move. Further (fast scrolling): one long jump straight there.
      leap(t);
    };

    const relayout = () => {
      goatW = climber.offsetWidth;
      goatH = climber.offsetHeight;
      wallTop = wall.getBoundingClientRect().top + window.scrollY;
      maxScroll = document.documentElement.scrollHeight - window.innerHeight;

      const all = layoutRoute(wall);
      route = all.filter((h) => h.kind !== "decor");
      // Re-render the holds only when they actually moved
      setHolds((previous) => (sameLayout(previous, all) ? previous : all));
      if (route.length === 0) return;
      if (moving) {
        moving.cancel();
        moving = null;
        climber.dataset.moving = "false";
      }
      current = current < 0 ? target() : Math.min(current, route.length - 1);
      place(current);
      climber.dataset.ready = "true";
    };

    let relayoutFrame = 0;
    const scheduleRelayout = () => {
      cancelAnimationFrame(relayoutFrame);
      relayoutFrame = requestAnimationFrame(relayout);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        follow();
      });
    };

    relayout();
    const observer = new ResizeObserver(scheduleRelayout);
    observer.observe(wall);
    document.fonts?.ready.then(scheduleRelayout);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", scheduleRelayout);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(relayoutFrame);
      moving?.cancel();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", scheduleRelayout);
    };
  }, []);

  return (
    <>
      {/* Holds: above the hero's orange panel (z-1), below the signs (z-10) */}
      <div ref={layerRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
        {/* Each hold shape is defined once and reused; the colour comes from `color` */}
        <svg className="absolute h-0 w-0">
          {HOLD_SHAPES.map((d, i) => (
            <symbol key={i} id={`hold-${i}`} viewBox={HOLD_VIEWBOX}>
              <path d={d} fill="currentColor" stroke="var(--ink)" strokeWidth="2.2" />
              <circle r="2.4" fill="var(--ink)" opacity="0.75" />
            </symbol>
          ))}
        </svg>
        {holds.map((hold, i) =>
          hold.kind === "pad" ? null : (
            <svg
              key={i}
              className={`hold-in absolute -translate-x-1/2 -translate-y-1/2 ${hold.kind === "decor" ? "opacity-70" : ""}`}
              style={{
                left: hold.x,
                top: hold.y,
                width: hold.size,
                height: hold.size * 0.8,
                rotate: `${hold.rotate}deg`,
                color: hold.color,
              }}
            >
              <use href={`#hold-${hold.shape}`} width="100%" height="100%" />
            </svg>
          ),
        )}
      </div>

      {/* The goat goes over everything on the wall (z-20) */}
      <div
        ref={climberRef}
        aria-hidden="true"
        data-ready="false"
        className="climber absolute left-0 top-0 z-20 w-[3.25rem] origin-bottom opacity-0 transition-opacity duration-500 data-[ready=true]:opacity-100 sm:w-16"
      >
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setBleats((n) => n + 1)}
          className="pointer-events-auto relative block w-full cursor-pointer touch-manipulation"
        >
          {bleats > 0 && (
            <span
              key={bleats}
              className="goat-bubble display absolute bottom-full left-1/2 mb-1 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-ink bg-paper px-2.5 py-1 text-xs"
            >
              Bèèè!
            </span>
          )}
          <div ref={faceRef} data-face="left" className="goat-face">
            <div className="goat-rest">
              <Goat sizes="64px" className="w-full drop-shadow-[2px_3px_0_rgb(22_22_26/0.25)]" />
            </div>
          </div>
        </button>
      </div>
    </>
  );
}
