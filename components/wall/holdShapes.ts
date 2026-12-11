/**
 * Outlines of the climbing holds, in a 40×32 box centred on 0,0
 * (viewBox "-20 -16 40 32"). Used by the route, the tape labels and the menu.
 */
export const HOLD_VIEWBOX = "-20 -16 40 32";

export const HOLD_SHAPES = [
  "M-17 2 C-17 -9 -6 -14 3 -13 C13 -12 18 -5 17 3 C16 10 8 13 0 12 C-9 12 -17 10 -17 2Z",
  "M-19 -2 C-18 -7 -8 -9 2 -8 C12 -8 19 -6 19 -1 C19 4 12 7 1 7 C-10 7 -19 4 -19 -2Z",
  "M-15 9 C-18 4 -10 -12 -2 -13 C6 -14 16 -4 16 4 C16 11 8 12 0 12 C-7 12 -13 12 -15 9Z",
  "M-16 0 C-16 -10 -8 -14 0 -14 C9 -14 16 -9 16 0 C16 9 9 13 0 13 C-9 13 -16 9 -16 0Z",
  "M-18 1 C-19 -6 -12 -11 -6 -9 C-2 -14 6 -14 9 -9 C15 -10 19 -4 17 2 C19 8 12 12 6 10 C1 14 -7 13 -10 9 C-16 10 -19 6 -18 1Z",
] as const;
