import type { ReactNode } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import Sign, { type Side } from "@/components/wall/Sign";

/** Opening hours (days with the same times share a row), then how to get in (`children`: the plans). */
export function Hours({ dict, side, children }: { dict: Dictionary["info"]; side: Side; children?: ReactNode }) {
  return (
    <Sign id="info" side={side} grade="5b" tape="var(--sun)" title={dict.title}>
      <p className="display-narrow text-sm text-muted">{dict.lastEntry}</p>
      <dl className="mt-3 divide-y-2 divide-dashed divide-line border-y-2 border-dashed border-line">
        {dict.hours.map((row) => (
          <div key={row.days} className="rise flex flex-col py-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
            <dt className="text-sm font-semibold sm:text-base">{row.days}</dt>
            <dd className="display whitespace-nowrap text-[clamp(1rem,5vw,1.25rem)] tabular-nums sm:text-2xl">{row.time}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-muted">{dict.note}</p>
      {children}
    </Sign>
  );
}

