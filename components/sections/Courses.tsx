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
 * The courses as cards, made like the "Just a session" price card (Plans): the name centred, then
 * a price board, one row per option (the length of a lesson and the lessons a month, a dotted
 * leader, the price a month in orange), and under a dashed rule a WhatsApp button that names the
 * course. A photo across the top. Side by side when there is room, one under the other on phones;
 * under the cards, the note on the medical certificate. The sign shows at once; the cards follow
 * when the courses have come from the spreadsheet.
 */
export default function Courses({ lang, dict, side }: { lang: Locale; dict: Dictionary["courses"]; side: Side }) {
  return (
    <Sign id="courses" side={side} title={dict.title}>
      <Suspense fallback={<CardsPlaceholder count={2} className={GRID} cardClassName="h-72" />}>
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
                <div className="relative aspect-[5/2] border-b-2 border-ink bg-orange/15">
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
                <h3 className="display break-words text-center text-base max-[380px]:hyphens-auto sm:text-lg">{name}</h3>
                {course.ages && <p className="mt-1 text-center text-sm font-semibold">{pick(course.ages, lang)}</p>}
                {course.options.length > 0 && (
                  <dl className="mt-4 space-y-3">
                    {course.options.map((option, i) => (
                      <Option key={i} option={option} lang={lang} dict={dict} />
                    ))}
                  </dl>
                )}
                {/* Under a dashed rule like the price card's extras; the buttons line up at the bottom */}
                <div className="mt-auto pt-4">
                  <div className="flex justify-center border-t-2 border-dashed border-ink/20 pt-4">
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
              </div>
            </li>
          );
        })}
      </ul>
      <p className="display-narrow mt-4 text-right text-sm text-orange">{dict.note}</p>
    </>
  );
}

/** A row of the price board: "1h · 4 lezioni al mese ..... 35 €" (the label says it is a month) */
function Option({ option, lang, dict }: { option: CourseOption; lang: Locale; dict: Dictionary["courses"] }) {
  const details = [option.duration, option.lessons !== null ? format(dict.lessons, { count: option.lessons }) : null].filter(Boolean);
  return (
    <div className="flex items-baseline gap-2">
      <dt className="min-w-0 text-sm font-semibold">{details.join(" · ")}</dt>
      <span aria-hidden="true" className="min-w-4 flex-1 border-b-2 border-dotted border-ink/30" />
      <dd className="pop display whitespace-nowrap text-[clamp(1.2rem,6vw,2rem)] leading-none text-orange tabular-nums">
        {option.priceCents !== null && formatPrice(option.priceCents, lang)}
      </dd>
    </div>
  );
}
