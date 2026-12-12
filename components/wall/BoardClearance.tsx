"use client";

import { useEffect, useRef } from "react";
import { LOGO_MASK } from "@/components/brand/logoMask";

/** Orange kept between the logo and the nearest hold, in px */
const MARGIN = 6;

const MASK = Uint8Array.from(atob(LOGO_MASK.bits), (c) => c.charCodeAt(0));
const masked = (c: number, r: number) =>
  c >= 0 && r >= 0 && c < LOGO_MASK.cols && r < LOGO_MASK.rows && (MASK[(r * LOGO_MASK.cols + c) >> 3] >> ((r * LOGO_MASK.cols + c) & 7)) & 1;

/**
 * Keeps the hero board's holds out from under the logo, as if the logo were printed on
 * the board and the holds set around it: hides every hold whose outline (plus MARGIN)
 * touches the logo's silhouette (LOGO_MASK). Where the logo lands depends on the screen,
 * so this runs in the browser, again on every resize. Without JS all holds show.
 *
 * Render it inside the board, next to `[data-board-holds]` (holds with data-col, data-row
 * and data-size) and `[data-board-logo]` (the logo, in a box the same as the holds').
 */
export default function BoardClearance() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const board = ref.current?.parentElement;
    const holds = board?.querySelector<HTMLElement>("[data-board-holds]");
    const logo = board?.querySelector<HTMLElement>("[data-board-logo]");
    if (!holds || !logo) return;
    const cols = Number(holds.dataset.cols);
    const rows = Number(holds.dataset.rows);

    const clear = () => {
      const w = holds.clientWidth;
      const h = holds.clientHeight;
      const cell = Math.min(w / cols, h / rows);
      // Offsets ignore the logo's entrance animation (a transform)
      const [lx, ly, lw, lh] = [logo.offsetLeft, logo.offsetTop, logo.offsetWidth, logo.offsetHeight];
      if (!lw || !lh) return;
      const sx = LOGO_MASK.cols / lw; // mask cells per px
      const sy = LOGO_MASK.rows / lh;

      for (const hold of holds.querySelectorAll<HTMLElement>("[data-col]")) {
        const cx = ((Number(hold.dataset.col) + 0.5) / cols) * w;
        const cy = ((rows - Number(hold.dataset.row) + 0.5) / rows) * h;
        // drawn cell * size * 1.25 wide (see Hero); 0.45 of it covers most rotations
        const radius = cell * Number(hold.dataset.size) * 1.25 * 0.45 + MARGIN;
        let hit = false;
        for (let r = Math.floor((cy - radius - ly) * sy); r <= Math.floor((cy + radius - ly) * sy) && !hit; r++) {
          for (let c = Math.floor((cx - radius - lx) * sx); c <= Math.floor((cx + radius - lx) * sx); c++) {
            if (!masked(c, r)) continue;
            // nearest point of this mask cell to the hold's centre
            const nx = Math.max(lx + c / sx, Math.min(cx, lx + (c + 1) / sx));
            const ny = Math.max(ly + r / sy, Math.min(cy, ly + (r + 1) / sy));
            if ((nx - cx) ** 2 + (ny - cy) ** 2 <= radius ** 2) {
              hit = true;
              break;
            }
          }
        }
        hold.style.visibility = hit ? "hidden" : "";
      }
    };

    clear();
    const observer = new ResizeObserver(clear);
    observer.observe(holds);
    observer.observe(logo);
    return () => observer.disconnect();
  }, []);

  return <span ref={ref} hidden />;
}
