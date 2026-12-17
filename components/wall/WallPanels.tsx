"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The wall's panels, like the gym's real walls: mostly light speckled panels
 * (the page background, see `body` in globals.css) with some OSB panels in
 * between, and angled seams where panels meet.
 *
 * The layout comes from the wall's size and a fixed pseudo-random sequence,
 * so it looks the same on every visit. The hero is split by one diagonal seam,
 * from top right to bottom left: OSB above it, hugging the logo
 * (`data-board-logo`), so the logo stands out; a light panel below it. On wide
 * screens the hero's intro (`data-hero-group`) is centred in that light panel from
 * here (`--hero-x` / `--hero-y` / `--hero-w` on the hero), clear of the goat's start at its
 * bottom right (`data-hero-goat`). Decorative (aria-hidden).
 * Must be a direct child of the `position: relative` wall wrapper, before the hero.
 */

type Point = [number, number];

interface Panel {
  points: Point[];
  vertical: boolean; // chips run upright
}

interface Layout {
  osb: Panel[];
  seams: [Point, Point][];
  /** Where the hero's group goes (its top-left corner) and how wide it is, on wide screens */
  group: { x: number; y: number; width: number } | null;
}

/** Share of panels that are OSB */
const OSB = 0.32;

const rand = (n: number) => {
  const x = Math.sin(n * 91.345 + 12.17) * 43758.5453;
  return x - Math.floor(x);
};

/** Where the hero's parts are, relative to the wall */
interface Hero {
  bottom: number;
  /** The navbar's height: the hero's visible top */
  top: number;
  logo: { left: number; top: number; right: number; bottom: number };
  /** The group's box now, and the widest it may be (its CSS max-width) */
  group: { width: number; height: number; max: number };
  /** The goat's start, at the bottom right: the group keeps clear of it */
  goat: { left: number; top: number } | null;
}

/** Room kept between the diagonal seam and the logo or the group, in px */
const HERO_GAP = 24;
/**
 * The logo's outermost points towards the seam, as shares of its box (public/brand/chiodo-fisso.png):
 * the bottom of the big O, the bottom of the last S, the foot of the F. The box's bottom-right
 * corner itself is empty, so the seam can cut across it.
 */
const LOGO_EDGE: Point[] = [
  [1, 0.72],
  [0.9, 0.88],
  [0.5, 1],
];
/** From this width, the hero's group sits beside the logo, centred in the light panel (Tailwind's lg) */
const SIDE_BY_SIDE = 1024;

/** The part of a convex polygon where `inside` is >= 0 (`inside` is linear: a half-plane) */
function clip(polygon: Point[], inside: (p: Point) => number): Point[] {
  const out: Point[] = [];
  polygon.forEach((a, i) => {
    const b = polygon[(i + 1) % polygon.length];
    const [fa, fb] = [inside(a), inside(b)];
    if (fa >= 0) out.push(a);
    if (fa >= 0 !== fb >= 0) {
      const t = fa / (fa - fb);
      out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
    }
  });
  return out;
}

/**
 * The hero's diagonal seam, as the line y = c - k·x, just past the logo's lettering (LOGO_EDGE),
 * so the OSB hugs the logo and the light panel gets the rest. Steep beside the logo on wide
 * screens, so the OSB stays narrow (the hero's height over ~20% of the wall's width); nearly flat
 * under it on narrow ones, where the intro is below the logo.
 */
function heroSeam(width: number, hero: Hero) {
  const { left, top, right, bottom } = hero.logo;
  const k = width >= SIDE_BY_SIDE ? Math.min(3.5, Math.max(0.9, (hero.bottom - hero.top) / (width * 0.2))) : width < 640 ? 0.07 : 0.12;
  const points: Point[] = width >= SIDE_BY_SIDE ? LOGO_EDGE.map(([x, y]) => [left + x * (right - left), top + y * (bottom - top)]) : [[right, bottom]];
  return { k, c: Math.max(...points.map(([x, y]) => y + HERO_GAP + k * (x + HERO_GAP))) };
}

/**
 * Where the group goes in the light panel, below the seam: as close to the middle of the
 * panel's height as it fits there, clear of the goat's start below it, and centred across the
 * room left at that height. As wide as it may be, or narrower where the panel has less room:
 * its text then wraps onto more lines, keeping about the same area.
 */
function placeGroup(width: number, hero: Hero, k: number, c: number) {
  const area = hero.group.width * hero.group.height;
  let spot = fitGroup(width, hero, k, c, hero.group.max, area);
  for (let w = hero.group.max - 16; !spot.fits && w >= 320; w -= 16) spot = fitGroup(width, hero, k, c, w, area);
  return spot;
}

function fitGroup(width: number, hero: Hero, k: number, c: number, w: number, area: number) {
  const h = area / w;
  const seamX = (y: number) => (c - y) / k;
  // Right edge at a height: the wall's, or the goat's left side where the group would reach down to it
  const rightAt = (y: number) => (hero.goat && y + h > hero.goat.top - HERO_GAP ? hero.goat.left - HERO_GAP : width - 48);
  const room = (y: number) => rightAt(y) - (seamX(y) + HERO_GAP) - w;
  const [minY, maxY] = [hero.top + HERO_GAP, Math.max(hero.top + HERO_GAP, hero.bottom - HERO_GAP - h)];
  const target = (Math.max(hero.top, c - k * width) + hero.bottom) / 2 - h / 2;
  // The fitting height nearest the middle; failing that, the one with the most room
  let best = minY;
  for (let y = minY; y <= maxY; y += 4) {
    const [fits, bestFits] = [room(y) >= 0, room(best) >= 0];
    if (fits !== bestFits ? fits : fits ? Math.abs(y - target) < Math.abs(best - target) : room(y) > room(best)) best = y;
  }
  const left = seamX(best) + HERO_GAP;
  return { x: Math.round(Math.max(left, (left + rightAt(best) - w) / 2)), y: Math.round(best), width: Math.round(w), fits: room(best) >= 0 };
}

/** `hero`: where the hero's logo and group are; the hero is split by a seam (see above). */
function layoutPanels(width: number, height: number, hero: Hero | null): Layout {
  const osb: Panel[] = [];
  const seams: [Point, Point][] = [];
  let group: Layout["group"] = null;
  const phone = width < 640;
  let n = 0;
  // Top edge of the current row: y at the left and at the right of the wall
  let top: Point = [0, 0];
  let base = 0;
  let row = 0;

  if (hero) {
    const { k, c } = heroSeam(width, hero);
    const H = hero.bottom;
    // OSB above the seam
    const rect: Point[] = [[0, 0], [width, 0], [width, H], [0, H]];
    osb.push({ points: clip(rect, ([x, y]) => c - k * x - y), vertical: false });
    // The seam, inside the hero (y falls as x grows)
    const x1 = k > 0 ? Math.max(0, (c - H) / k) : 0;
    const x2 = k > 0 ? Math.min(width, c / k) : width;
    if (x1 < x2) seams.push([[x1, c - k * x1], [x2, c - k * x2]]);
    seams.push([[0, H], [width, H]]);
    top = [H, H];
    base = H;
    row = 1;
    if (width >= SIDE_BY_SIDE) {
      const { x, y, width: w } = placeGroup(width, hero, k, c);
      group = { x, y, width: w };
    }
  }

  while (top[0] < height || top[1] < height) {
    base += (phone ? 380 : 460) + rand(n++) * 260;
    const tilt = (rand(n++) - 0.5) * Math.min(180, width * 0.3);
    const bottom: Point = [base - tilt / 2, base + tilt / 2];
    const yTop = (x: number) => top[0] + ((top[1] - top[0]) * x) / width;
    const yBottom = (x: number) => bottom[0] + ((bottom[1] - bottom[0]) * x) / width;

    // Seams between panels in the row, slanted a little: [x at top, x at bottom]
    const cuts = phone ? 1 : 1 + (rand(n++) > 0.55 ? 1 : 0);
    const edges: Point[] = [[0, 0]];
    for (let c = 1; c <= cuts; c++) {
      const x = (width * c) / (cuts + 1) + (rand(n++) - 0.5) * width * 0.18;
      const slant = (rand(n++) - 0.5) * (phone ? 90 : 160);
      edges.push([x - slant / 2, x + slant / 2]);
    }
    edges.push([width, width]);

    for (let i = 0; i < edges.length - 1; i++) {
      const [lt, lb] = edges[i];
      const [rt, rb] = edges[i + 1];
      // The row right under the hero is all light, so the hero's OSB stands out; then OSB now and then
      if (rand(n++) < OSB && !(row === 1 && hero)) {
        osb.push({
          points: [[lt, yTop(lt)], [rt, yTop(rt)], [rb, yBottom(rb)], [lb, yBottom(lb)]],
          vertical: rand(n++) > 0.5,
        });
      }
      if (i > 0) seams.push([[lt, yTop(lt)], [lb, yBottom(lb)]]);
    }
    seams.push([[0, bottom[0]], [width, bottom[1]]]);
    top = bottom;
    row++;
  }
  return { osb, seams, group };
}

export default function WallPanels() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number; hero: Hero | null } | null>(null);

  useEffect(() => {
    const wall = ref.current?.parentElement;
    if (!wall) return;
    const observer = new ResizeObserver(() => {
      const width = Math.round(wall.clientWidth);
      const height = Math.round(wall.clientHeight);
      // Layout boxes relative to the wall (offsets ignore the entrance animations, transforms)
      const box = (selector: string) => {
        const el = wall.querySelector<HTMLElement>(selector);
        if (!el?.offsetWidth) return null;
        let x = 0;
        let y = 0;
        for (let node: HTMLElement | null = el; node && node !== wall; node = node.offsetParent as HTMLElement | null) {
          x += node.offsetLeft;
          y += node.offsetTop;
        }
        return { left: Math.round(x), top: Math.round(y), right: Math.round(x + el.offsetWidth), bottom: Math.round(y + el.offsetHeight) };
      };
      const [top, logo, group, goat] = [box("#top"), box("[data-board-logo]"), box("[data-hero-group]"), box("[data-hero-goat]")];
      const groupEl = wall.querySelector<HTMLElement>("[data-hero-group]");
      const max = groupEl ? parseFloat(getComputedStyle(groupEl).maxWidth) : NaN;
      const nav = document.querySelector("header")?.offsetHeight ?? 0;
      const hero =
        top && logo && group
          ? {
              bottom: top.bottom,
              top: nav,
              logo,
              group: { width: group.right - group.left, height: group.bottom - group.top, max: Number.isFinite(max) ? max : width },
              goat: goat && { left: goat.left, top: goat.top },
            }
          : null;
      setSize((s) =>
        s && s.width === width && s.height === height && JSON.stringify(s.hero) === JSON.stringify(hero) ? s : { width, height, hero },
      );
    });
    observer.observe(wall);
    const group = wall.querySelector("[data-hero-group]");
    if (group) observer.observe(group);
    return () => observer.disconnect();
  }, []);

  const layout = size ? layoutPanels(size.width, size.height, size.hero) : null;
  const groupX = layout?.group?.x;
  const groupY = layout?.group?.y;
  const groupW = layout?.group?.width;

  // Place the hero's group in its light panel, then let ClimbingRoute measure the goat's
  // start holds again (they moved with it)
  useEffect(() => {
    const hero = ref.current?.parentElement?.querySelector<HTMLElement>("#top");
    if (!hero) return;
    if (groupX === undefined || groupY === undefined || groupW === undefined) {
      for (const name of ["--hero-x", "--hero-y", "--hero-w"]) hero.style.removeProperty(name);
    } else {
      hero.style.setProperty("--hero-x", `${groupX}px`);
      hero.style.setProperty("--hero-y", `${groupY}px`);
      hero.style.setProperty("--hero-w", `${groupW}px`);
    }
    window.dispatchEvent(new Event("resize"));
  }, [groupX, groupY, groupW]);

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {layout?.osb.map((panel, i) => {
        // Each panel is its own box, so its T-nut grid and chips start fresh, like a real panel
        const xs = panel.points.map(([x]) => x);
        const ys = panel.points.map(([, y]) => y);
        const left = Math.min(...xs);
        const top = Math.min(...ys);
        return (
          <div
            key={i}
            className={`osb-panel absolute ${panel.vertical ? "osb-panel-v" : ""}`}
            style={{
              left,
              top,
              width: Math.max(...xs) - left,
              height: Math.max(...ys) - top,
              clipPath: `polygon(${panel.points.map(([x, y]) => `${x - left}px ${y - top}px`).join(", ")})`,
            }}
          />
        );
      })}
      {layout && (
        <svg className="absolute left-0 top-0" width={size!.width} height={size!.height}>
          {layout.seams.map(([[x1, y1], [x2, y2]], i) => {
            const horizontal = Math.abs(x2 - x1) > Math.abs(y2 - y1);
            const [dx, dy] = horizontal ? [0, 1.5] : [1.5, 0];
            return (
              <g key={i}>
                {/* the gap between two panels, and the lit edge of the next one */}
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgb(22 22 26 / 0.28)" strokeWidth="1.5" />
                <line x1={x1 + dx} y1={y1 + dy} x2={x2 + dx} y2={y2 + dy} stroke="rgb(255 255 255 / 0.6)" strokeWidth="1" />
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}
