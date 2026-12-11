import Image from "next/image";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { WhatsAppIcon } from "@/components/icons";
import Sign, { type Side } from "@/components/wall/Sign";
import { format, pick, type Locale } from "@/lib/i18n";
import { getCourses } from "@/lib/info";
import { whatsappUrl } from "@/lib/site";

const ACCENTS = ["var(--sun)", "var(--pink)", "var(--teal)", "var(--green)"];

/** Courses as swipeable cards, each with a WhatsApp button that names the course. */
export default async function Courses({
  lang,
  dict,
  side,
}: {
  lang: Locale;
  dict: Dictionary["courses"];
  side: Side;
}) {
  const courses = await getCourses();
  const comingSoon = courses.length > 0 && courses.every((c) => !c.schedule && !c.priceLabel);

  return (
    <Sign
      id="courses"
      side={side}
      grade="6a"
      tape="var(--violet)"
      tapeInk="var(--paper)"
      title={dict.title}
      badge={
        comingSoon && (
          <span className="display rotate-3 rounded-full border-2 border-ink bg-sun px-3 py-1.5 text-xs">
            {dict.comingSoon}
          </span>
        )
      }
    >
      {courses.length === 0 ? (
        <p className="display text-xl">{dict.empty}</p>
      ) : (
        <ul className="swipe">
          {courses.map((course, i) => {
            const name = pick(course.name, lang);
            return (
              <li key={course.id} className="w-[82%] sm:w-[46%] lg:w-[31%]">
                <article className="flex h-full flex-col overflow-hidden rounded-xl border-2 border-ink bg-paper">
                  <div
                    className="relative aspect-[5/4] border-b-2 border-ink"
                    style={{ background: ACCENTS[i % ACCENTS.length] }}
                  >
                    {course.imageUrl && (
                      <Image
                        src={course.imageUrl}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 16rem, (min-width: 640px) 45vw, 80vw"
                        className="object-cover mix-blend-multiply grayscale"
                      />
                    )}
                    <h3 className="display-narrow absolute bottom-3 left-3 right-3 break-words text-xl font-black leading-none text-paper hyphens-auto sm:text-2xl [text-shadow:2px_2px_0_var(--ink)]">
                      {name}
                    </h3>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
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
                      className="btn btn-sm mt-4 self-start"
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
    </Sign>
  );
}
