import type { Dictionary } from "@/app/[lang]/dictionaries";
import Sign, { type Side } from "@/components/wall/Sign";

/**
 * The gym in numbers, all shown alike: a big orange figure (styled like the prices) over a
 * short label, between dashed rules like the opening hours. One per row while the sign is
 * narrow, side by side once it is 36rem wide. Nothing here is boxed with an outline or a hard
 * shadow, so it does not look like something to click (those are the page's buttons and link
 * cards).
 */
export default function Facts({ dict, side }: { dict: Dictionary["facts"]; side: Side }) {
  return (
    <Sign id="facts" side={side} title={dict.title}>
      <div className="@container">
        <ul className="grid divide-y-2 divide-dashed divide-line border-y-2 border-dashed border-line @[36rem]:auto-cols-fr @[36rem]:grid-flow-col @[36rem]:divide-x-2 @[36rem]:divide-y-0">
          {dict.items.map((stat) => (
            <li key={stat.value} className="rise flex flex-col items-center justify-center gap-1.5 px-3 py-4 text-center @[36rem]:py-6">
              {/* normal-case: units stay as written (m², not M²); long figures (Moonboard 40°) wrap between words */}
              <span className="pop display text-balance text-[clamp(1.8rem,10cqw,2.4rem)] normal-case leading-none text-orange @[36rem]:text-[clamp(1.4rem,4.2cqw,2.2rem)]">
                {stat.value}
              </span>
              <span className="text-sm font-semibold">{stat.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </Sign>
  );
}
