import Image from "next/image";
import { Suspense } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import CardsPlaceholder from "@/components/CardsPlaceholder";
import { WhatsAppIcon } from "@/components/icons";
import Sign, { type Side } from "@/components/wall/Sign";
import { getCourses } from "@/lib/content";
import { format, formatPrice, pick, type Locale } from "@/lib/i18n";
import { optimizable } from "@/lib/images";
import { whatsappUrl } from "@/lib/site";
import type { CourseOption } from "@/types";

/**
 * The courses as cards, like the price cards (Plans): side by side when there is room, one under
 * the other on phones. Each card has a photo across its top, the course's name (in orange), who it
 * is for, and its options: the length of a lesson on an orange starburst, the price a month and
 * the lessons a month. Then a WhatsApp button that names the course; under the cards, the note on
 * the medical certificate. The sign shows at once; the cards follow when the courses have come
 * from the spreadsheet.
 */
export default function Courses({ lang, dict, side }: { lang: Locale; dict: Dictionary["courses"]; side: Side }) {
  return (
    <Sign id="courses" side={side} title={dict.title}>
      <Suspense fallback={<CardsPlaceholder count={2} className={GRID} cardClassName="h-96" />}>
        <CourseList lang={lang} dict={dict} />
      </Suspense>
    </Sign>
  );
}

/** The same grid as the price cards */
const GRID = "grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]";

async function CourseList({ lang, dict }: { lang: Locale; dict: Dictionary["courses"] }) {
  const courses = await getCourses();
  if (courses.length === 0) return <p className="display text-xl">{dict.empty}</p>;

  return (
    <>
      <ul className={GRID}>
        {courses.map((course) => {
          const name = pick(course.name, lang);
          return (
            <li key={course.id} className="rise flex min-w-0 flex-col overflow-hidden rounded-xl border-2 border-ink bg-paper">
              {course.imageUrl && (
                <div className="relative aspect-[16/10] border-b-2 border-ink bg-orange/15">
                  <Image
                    src={course.imageUrl}
                    unoptimized={!optimizable(course.imageUrl)}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 24rem, 90vw"
                    className="object-cover"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col p-3 sm:p-5">
                {/* Long German words only get hyphenated on the narrowest phones */}
                <h3 className="display break-words text-[clamp(1.2rem,5.5vw,1.6rem)] text-orange max-[380px]:hyphens-auto">{name}</h3>
                {course.ages && <p className="display-narrow mt-2 text-sm">{pick(course.ages, lang)}</p>}
                {course.options.length > 0 && (
                  <ul className="mt-4 space-y-3">
                    {course.options.map((option, i) => (
                      <Option key={i} option={option} lang={lang} dict={dict} />
                    ))}
                  </ul>
                )}
                {/* The buttons line up at the bottom of the cards */}
                <div className="mt-auto pt-5">
                  <a
                    href={whatsappUrl(format(dict.whatsappMessage, { course: name }))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp btn-sm"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    {dict.contact}
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="display-narrow mt-4 text-right text-sm text-orange">{dict.note}</p>
    </>
  );
}

function Option({ option, lang, dict }: { option: CourseOption; lang: Locale; dict: Dictionary["courses"] }) {
  return (
    <li className="flex items-center gap-4">
      {option.duration && <Starburst label={option.duration} />}
      <div>
        {option.priceCents !== null && (
          <p className="display text-[clamp(1.25rem,5.5vw,1.6rem)] leading-none tabular-nums">
            {formatPrice(option.priceCents, lang)}
            <span className="text-[0.55em]">{dict.perMonth}</span>
          </p>
        )}
        {option.lessons !== null && <p className="mt-1 text-sm font-semibold">{format(dict.lessons, { count: option.lessons })}</p>}
      </div>
    </li>
  );
}

/** The 16 points of a starburst, in a 100×100 box */
const STAR = Array.from({ length: 32 }, (_, i) => {
  const r = i % 2 ? 39 : 50;
  const a = (i / 32) * 2 * Math.PI - Math.PI / 2;
  return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
}).join(" ");

/** An orange starburst with a short label on it (the length of a lesson) */
function Starburst({ label }: { label: string }) {
  return (
    <span className="relative grid h-14 w-14 shrink-0 place-items-center">
      <svg viewBox="0 0 100 100" aria-hidden="true" className="pop absolute inset-0 h-full w-full">
        <polygon points={STAR} fill="var(--orange)" />
      </svg>
      <span className="display relative text-lg text-paper">{label}</span>
    </span>
  );
}
