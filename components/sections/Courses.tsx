import Image from "next/image";
import { Suspense } from "react";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import CardsPlaceholder from "@/components/CardsPlaceholder";
import { WhatsAppIcon } from "@/components/icons";
import Sign, { type Side } from "@/components/wall/Sign";
import { getCourses } from "@/lib/content";
import { format, pick, type Locale } from "@/lib/i18n";
import { optimizable } from "@/lib/images";
import { whatsappUrl } from "@/lib/site";

const ACCENTS = ["var(--sun)", "var(--pink)", "var(--teal)", "var(--green)"];

/**
 * Courses as cards (stacked on phones, swipeable from sm up), each with a WhatsApp button that
 * names the course. The sign shows at once; the cards follow when the courses have come from the
 * spreadsheet.
 */
export default function Courses({ lang, dict, side }: { lang: Locale; dict: Dictionary["courses"]; side: Side }) {
  return (
    <Sign id="courses" side={side} title={dict.title}>
      <Suspense fallback={<CardsPlaceholder count={2} className="swipe" cardClassName={`${CARD_WIDTH} h-80 sm:h-96`} />}>
        <CourseList lang={lang} dict={dict} />
      </Suspense>
    </Sign>
  );
}

const CARD_WIDTH = "sm:w-[46%] lg:w-[31%]";

async function CourseList({ lang, dict }: { lang: Locale; dict: Dictionary["courses"] }) {
  const courses = await getCourses();

  return (
    <>
      {courses.length === 0 ? (
        <p className="display text-xl">{dict.empty}</p>
      ) : (
        <ul className="swipe">
          {courses.map((course, i) => {
            const name = pick(course.name, lang);
            return (
              <li key={course.id} className={CARD_WIDTH}>
                <article className="flex h-full flex-col overflow-hidden rounded-xl border-2 border-ink bg-paper">
                  <div
                    className="relative aspect-[16/10] border-b-2 border-ink sm:aspect-[5/4]"
                    style={{ background: ACCENTS[i % ACCENTS.length] }}
                  >
                    {course.imageUrl && (
                      <Image
                        src={course.imageUrl}
                        unoptimized={!optimizable(course.imageUrl)}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 16rem, (min-width: 640px) 45vw, 90vw"
                        className="object-cover"
                      />
                    )}
                    <h3 className="display-narrow absolute bottom-3 left-3 right-3 break-words text-xl font-black leading-none text-paper hyphens-auto sm:text-2xl [text-shadow:2px_2px_0_var(--ink)]">
                      {name}
                    </h3>
                  </div>
                  <div className="flex flex-1 flex-col p-3 sm:p-4">
                    {course.description && <p className="break-words font-semibold hyphens-auto">{pick(course.description, lang)}</p>}
                    {(course.schedule || course.priceLabel) && (
                      <p className="mt-2 text-sm text-muted">
                        {[course.schedule, course.priceLabel]
                          .filter((v) => v !== null)
                          .map((v) => pick(v, lang))
                          .join(" · ")}
                      </p>
                    )}
                    {course.instructor && (
                      <p className="mt-auto border-t-2 border-dashed border-line pt-3 text-sm">
                        <span className="display-narrow block font-black">{course.instructor}</span>
                        {course.instructorRole && <span className="text-muted">{pick(course.instructorRole, lang)}</span>}
                      </p>
                    )}
                    <a
                      href={whatsappUrl(format(dict.whatsappMessage, { course: name }))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-whatsapp btn-sm mt-4 self-start"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      {dict.contact}
                    </a>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
