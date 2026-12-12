import type { Dictionary } from "@/app/[lang]/dictionaries";
import Sign, { type Side } from "@/components/wall/Sign";

const TILES = ["bg-sun", "bg-pink", "bg-teal", "bg-violet text-paper"];

/**
 * The gym in numbers: Moonboard, number of boulders, square metres, distance from Udine.
 * One tile per row while the sign is narrow (two columns are too narrow for words like
 * "Kletterwand"), a 2-column grid once the sign is 36rem wide, with the headline fact
 * spanning it. Text is centred.
 */
export default function Facts({ dict, side }: { dict: Dictionary["facts"]; side: Side }) {
  const wide = (i: number) => i === 0 || (i === dict.items.length - 1 && dict.items.length % 2 === 0);

  return (
    <Sign id="facts" side={side} grade="4" tape="var(--green)" title={dict.title}>
      <div className="@container">
        <ul className="grid gap-3 @[36rem]:grid-cols-2">
          {dict.items.map((item, i) => (
            <li
              key={item}
              className={`rise display-narrow flex min-h-[4.5rem] items-center justify-center rounded-xl border-2 border-ink p-3 text-center font-black leading-[0.95] tracking-normal [container-type:inline-size] [overflow-wrap:anywhere] @[36rem]:min-h-[6.5rem] ${
                TILES[i % TILES.length]
              } ${wide(i) ? "min-h-[6rem] @[36rem]:col-span-2" : ""}`}
            >
              {/* Sized on the tile's own width (cqw), not the screen's: the small tiles
                  fit ~26 letters on a line. */}
              <span className={wide(i) ? "text-[clamp(1.1rem,9cqw,2.6rem)]" : "text-[clamp(0.8rem,calc(100cqw/16.5),1.6rem)]"}>
                {item}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Sign>
  );
}
