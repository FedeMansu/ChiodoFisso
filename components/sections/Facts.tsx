import type { Dictionary } from "@/app/[lang]/dictionaries";
import Sign, { type Side } from "@/components/wall/Sign";

const TILES = ["bg-sun", "bg-pink", "bg-teal", "bg-violet text-paper"];

/**
 * The gym in numbers: Moonboard, number of boulders, square metres.
 * One tile per row on phones (two columns are too narrow for words like
 * "Kletterwand"), a 2-column grid from 480px with the headline fact spanning it.
 */
export default function Facts({ dict, side }: { dict: Dictionary["facts"]; side: Side }) {
  const wide = (i: number) => i === 0 || (i === dict.items.length - 1 && dict.items.length % 2 === 0);

  return (
    <Sign id="facts" side={side} grade="6c" tape="var(--green)" title={dict.title}>
      <ul className="grid gap-3 min-[480px]:grid-cols-2">
        {dict.items.map((item, i) => (
          <li
            key={item}
            className={`rise display-narrow flex min-h-[4.5rem] items-end rounded-xl border-2 border-ink p-3 font-black leading-[0.95] tracking-normal [overflow-wrap:anywhere] min-[480px]:min-h-[6.5rem] ${
              TILES[i % TILES.length]
            } ${
              wide(i)
                ? "min-h-[6rem] text-[clamp(1.1rem,5.2vw,2.6rem)] min-[480px]:col-span-2"
                : "text-[clamp(1rem,4.4vw,1.6rem)]"
            }`}
          >
            {item}
          </li>
        ))}
      </ul>
    </Sign>
  );
}
