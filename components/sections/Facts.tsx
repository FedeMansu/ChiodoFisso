import type { Dictionary } from "@/app/[lang]/dictionaries";
import Sign, { type Side } from "@/components/wall/Sign";

/**
 * The gym in numbers. The first fact (the Moonboard) is the headline, on a dark band. The others
 * are stats, a big orange figure (styled like the prices) over a short label, between dashed
 * rules like the opening hours: one per row while the sign is narrow, three across once it is
 * 36rem wide. Nothing here is boxed with an outline or a hard shadow, so it does not look like
 * something to click (those are the page's buttons and link cards).
 */
export default function Facts({ dict, side }: { dict: Dictionary["facts"]; side: Side }) {
  const [headline, ...stats] = dict.items;

  return (
    <Sign id="facts" side={side} title={dict.title}>
      <div className="@container space-y-4">
        {headline && (
          <p className="rise flex min-h-[6rem] flex-col items-center justify-center gap-1 rounded-xl bg-ink p-4 text-center text-paper @[36rem]:min-h-[7.5rem]">
            <span className="display break-words text-[clamp(1.1rem,7cqw,2.8rem)]">{headline.value}</span>
            <span className="display-narrow text-[clamp(0.85rem,3.4cqw,1.25rem)] text-orange">{headline.label}</span>
          </p>
        )}
        {stats.length > 0 && (
          <ul className="grid divide-y-2 divide-dashed divide-line border-y-2 border-dashed border-line @[36rem]:grid-cols-3 @[36rem]:divide-x-2 @[36rem]:divide-y-0">
            {stats.map((stat) => (
              <li
                key={stat.value}
                className="rise flex flex-col items-center justify-center gap-1.5 px-3 py-4 text-center @[36rem]:py-5"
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
