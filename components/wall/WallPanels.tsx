"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The wall's panels, like the gym's real walls: mostly light speckled panels
 * (the page background, see `body` in globals.css) with some OSB panels in
 * between, and angled seams where panels meet.
 *
 * The layout comes from the wall's size and a fixed pseudo-random sequence,
 * so it looks the same on every visit. The panels start below the hero, with a
 * row of light panels first. Decorative (aria-hidden).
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
}

/** Share of panels that are OSB */
const OSB = 0.32;

const rand = (n: number) => {
  const x = Math.sin(n * 91.345 + 12.17) * 43758.5453;
  return x - Math.floor(x);
};

/** `start`: where the panels begin (the bottom of the hero); the first row is all light panels. */
function layoutPanels(width: number, height: number, start: number): Layout {
  const osb: Panel[] = [];
  const seams: [Point, Point][] = [];
  const phone = width < 640;
  let n = 0;
  // Top edge of the current row: y at the left and at the right of the wall
  let top: Point = [start, start];
  let base = start;
  let row = 0;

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
      if (rand(n++) < OSB && row > 0) {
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
  return { osb, seams };
}

export default function WallPanels() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number; start: number } | null>(null);

  useEffect(() => {
    const wall = ref.current?.parentElement;
    if (!wall) return;
    const observer = new ResizeObserver(() => {
      const width = Math.round(wall.clientWidth);
      const height = Math.round(wall.clientHeight);
      const start = Math.round(wall.querySelector<HTMLElement>("#top")?.offsetHeight ?? 0);
      setSize((s) => (s && s.width === width && s.height === height && s.start === start ? s : { width, height, start }));
    });
    observer.observe(wall);
    return () => observer.disconnect();
  }, []);

  const layout = size ? layoutPanels(size.width, size.height, size.start) : null;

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
