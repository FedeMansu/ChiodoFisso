import type { Dictionary } from "@/app/[lang]/dictionaries";
import Sign, { type Side } from "@/components/wall/Sign";

/**
 * The gym in numbers. The first fact (the Moonboard) is the headline: a dark tile like the
 * highlighted price card. The others are stats, a big orange figure (styled like the prices)
 * over a short label: one per row while the sign is narrow, three across once it is 36rem wide.
 */
export default function Facts({ dict, side }: { dict: Dictionary["facts"]; side: Side }) {
  const [headline, ...stats] = dict.items;

  return (
    <Sign id="facts" side={side} title={dict.title}>
      <div className="@container space-y-3">
        {headline && (
          <p className="rise flex min-h-[6rem] flex-col items-center justify-center gap-1 rounded-xl border-2 border-ink bg-ink p-4 text-center text-paper shadow-[4px_4px_0_var(--orange)] @[36rem]:min-h-[7.5rem]">
            <span className="display break-words text-[clamp(1.1rem,7cqw,2.8rem)]">{headline.value}</span>
            <span className="display-narrow text-[clamp(0.85rem,3.4cqw,1.25rem)] text-orange">{headline.label}</span>
          </p>
        )}
        {stats.length > 0 && (
          <ul className="grid gap-3 @[36rem]:grid-cols-3">
            {stats.map((stat) => (
              <li
                key={stat.value}
                className="rise flex min-h-[4.75rem] flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-ink bg-paper p-3 text-center @[36rem]:min-h-[7rem]"
              >
                {/* normal-case: units stay as written (m², not M²) */}
                <span className="pop display whitespace-nowrap text-[clamp(1.8rem,10cqw,2.4rem)] normal-case text-orange">{stat.value}</span>
                <span className="text-sm font-semibold">{stat.label}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Sign>
  );
}
