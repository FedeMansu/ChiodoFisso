import type { CSSProperties, ReactNode } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import BrandLogo from "@/components/brand/BrandLogo";
import BoardClearance from "@/components/wall/BoardClearance";
import { HOLD_SHAPES, HOLD_VIEWBOX } from "@/components/wall/holdShapes";

/*
 * The start of the wall: the whole orange zone is the gym's LED training board, with the
 * logo in the middle. Its set is copied from the real board: a hold on every point of the
 * grid (11 columns A–K, 18 rows), blue or cream as in the gym. Only the two start holds
 * are lit (blue, with green LEDs coming on at load): they are the goat's first holds
 * (`data-route-start-hold`, see ClimbingRoute). The logo is set into the board, with the
 * holds cleared around it (BoardClearance).
 */

const COLS = "ABCDEFGHIJK".split("");
const ROWS = 18;

interface BoardHold {
  col: number; // 0 = A
  row: number; // 1 = bottom
  shape: number;
  rotate: number;
  size: number; // relative to a grid cell
  color: string;
  start: boolean; // one of the goat's start holds, lit
}

/**
 * The gym's board, row 18 (top) to row 1, columns A–K: b = blue hold, c = cream hold,
 * upper case = one of the big ones. Transcribed from a photo of the real board.
 */
const SET = [
  "cbBccbbBbcb",
  "bcbcbbbCbcb",
  "bcbccbcccbB",
  "cbbbcbbbcBc",
  "bcbBbBcbbcb",
  "cbbcbbbbccb",
  "cbbbcbbbccb",
  "BcbcbcccbBb",
  "bbbcbbcBBbb",
  "bBcbbcCbbbc",
  "bbbcbBbcbcc",
  "cccbcbBbbcb",
  "cbcbbcbccbc",
  "bbbcbbbBcbb",
  "cbccbbbcBcb",
  "bbbccbbcbbc",
  "cbbccccbccb",
  "bcbBcbbcbcb",
];
/**
 * Tone on tone, so the board reads as texture behind the logo: the gym's blue holds are a
 * darker orange, the cream ones a lighter orange. Only the lit start holds keep the real blue.
 */
const SET_COLORS: Record<string, string> = { b: "#d9420c", c: "#ffa476" };
const START_COLOR = "#3f6fd8";

// The goat's start holds, [column, row], bottom right, towards the free side of the first
// sign (bottom first: the LEDs come on in this order)
const STARTS: [number, number][] = [
  [8, 1],
  [9, 3],
];

const rand = (n: number) => {
  const x = Math.sin(n * 47.853 + 3.91) * 43758.5453;
  return x - Math.floor(x);
};

/** Every grid point of the set. */
const HOLDS: BoardHold[] = (() => {
  const holds: BoardHold[] = [];
  let n = 1;
  for (let row = 1; row <= ROWS; row++) {
    for (let col = 0; col < COLS.length; col++) {
      const code = SET[ROWS - row][col];
      const big = code === code.toUpperCase();
      // The goat stands on the start holds: roughly level, like a jug, and not too small
      const start = STARTS.some(([c, r]) => c === col && r === row);
      holds.push({
        col,
        row,
        shape: Math.floor(rand(n++) * HOLD_SHAPES.length),
        rotate: start ? Math.round((rand(n++) - 0.5) * 40) : Math.round(rand(n++) * 360),
        size: big ? 0.85 + rand(n++) * 0.1 : start ? 0.72 : 0.5 + rand(n++) * 0.2,
        color: start ? START_COLOR : SET_COLORS[code.toLowerCase()],
        start,
      });
    }
  }
  return holds;
})();

const LED_COLOR = "#3dff7a";
// Order in which the LEDs come on, bottom first
const ledOrder = (row: number) => STARTS.findIndex(([, r]) => r === row);
/** One grid cell's smaller side, inside the holds layer (a size container) */
const CELL = `min(100cqw / ${COLS.length}, 100cqh / ${ROWS})`;

/** The grid that fills the zone: T-nuts, holds and the lit start. */
function BoardGrid({ logo }: { logo: ReactNode }) {
  return (
    <div className="absolute inset-x-4 bottom-4 top-16 sm:inset-x-8">
      {/* T-nuts, one per hold position */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(circle, rgb(22 22 26 / 0.32) 1.7px, transparent 2.4px)",
          backgroundSize: `calc(100% / ${COLS.length}) calc(100% / ${ROWS})`,
        }}
      />

      {/* Holds and LEDs, on the grid */}
      <div
        aria-hidden="true"
        data-board-holds
        data-cols={COLS.length}
        data-rows={ROWS}
        className="absolute inset-0 [container-type:size]"
      >
        {HOLDS.map((hold, i) => {
          const left = `${((hold.col + 0.5) / COLS.length) * 100}%`;
          const top = `${((ROWS - hold.row + 0.5) / ROWS) * 100}%`;
          const width = `calc(${CELL} * ${hold.size * 1.25})`;
          return (
            <div key={i} data-col={hold.col} data-row={hold.row} data-size={hold.size}>
              <svg
                viewBox={HOLD_VIEWBOX}
                className="hold-in absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left, top, width, rotate: `${hold.rotate}deg` }}
              >
                <path d={HOLD_SHAPES[hold.shape]} fill={hold.color} stroke="var(--ink)" strokeOpacity={hold.start ? 1 : 0.45} strokeWidth={hold.start ? 2.2 : 1.4} />
                <circle r="2" fill="var(--ink)" opacity={hold.start ? 0.6 : 0.35} />
              </svg>
              {/* The goat's start holds: a marker at the hold's centre, as wide as the hold,
                  for ClimbingRoute to measure (SVGs have no offsets) */}
              {hold.start && (
                <span
                  data-route-start-hold
                  data-shape={hold.shape}
                  data-rotate={hold.rotate}
                  className="absolute h-0"
                  style={{ left, top, width }}
                />
              )}
              {/* LEDs go just below the hold, where the goat standing on it doesn't hide them */}
              {hold.start && (
                <span
                  className="board-led absolute h-2 w-2 rounded-full"
                  style={
                    {
                      left,
                      top: `calc(${top} + ${CELL} * 0.55)`,
                      "--led": LED_COLOR,
                      "--delay": `${0.8 + ledOrder(hold.row) * 0.18}s`,
                    } as CSSProperties
                  }
                />
              )}
            </div>
          );
        })}
      </div>

      {/* The logo: centred, a little above the middle (clear of the goat's start), the holds cleared around it */}
      <div className="absolute inset-0 flex items-center justify-center pb-[16svh]">{logo}</div>
      <BoardClearance />

    </div>
  );
}

export default function Hero({ dict }: { dict: Dictionary["hero"] }) {
  return (
    <section id="top" className="relative overflow-hidden border-b-2 border-ink bg-orange">
      <div className="relative mx-auto min-h-[100svh] w-full max-w-6xl px-4 sm:px-8">
        <BoardGrid
          logo={
            <div data-board-logo className="hero-out logo-shadow w-[min(88vw,42rem,70svh)]">
              <h1 className="logo-in">
                <BrandLogo alt={dict.logoAlt} preload />
              </h1>
            </div>
          }
        />
      </div>
    </section>
  );
}
