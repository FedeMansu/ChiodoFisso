import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Contacts from "@/components/sections/Contacts";
import Courses from "@/components/sections/Courses";
import Facts from "@/components/sections/Facts";
import Gallery from "@/components/sections/Gallery";
import Hero from "@/components/sections/Hero";
import { Hours } from "@/components/sections/Info";
import Merch from "@/components/sections/Merch";
import Plans from "@/components/sections/Plans";
import ClimbingRoute from "@/components/wall/ClimbingRoute";
import CrashPad from "@/components/wall/CrashPad";
import type { Side } from "@/components/wall/Sign";
import WallPanels from "@/components/wall/WallPanels";
import { hasLocale } from "@/lib/i18n";
import { site } from "@/lib/site";
import { getDictionary } from "./dictionaries";

// Regenerated at most every 5 minutes, to pick up edits to the content spreadsheet.
// What comes from the spreadsheet (prices, courses, events) is behind <Suspense> in its section,
// so when the page is rendered on request the rest is sent at once and those follow.
// (Not Cache Components / "use cache": Cloudflare Workers does not fully support them yet,
// and the page hung there.)
export const revalidate = 300;

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  // Signs alternate sides down the wall, starting on the left (the route starts on the right in the hero).
  // Optional signs (merch) may be missing, so sides are handed out in render order.
  let n = 0;
  const next = (): Side => (n++ % 2 === 0 ? "left" : "right");

  return (
    <>
      <Navbar lang={lang} labels={dict.nav} />
      {/* The wall: the route layer measures everything inside it */}
      <div className="relative flex-1 overflow-x-clip">
        <ClimbingRoute />
        <WallPanels />
        <Hero dict={dict.hero} />
        <main className="pt-4">
          <Facts dict={dict.facts} side={next()} />
          <Hours dict={dict.info} side={next()}>
            <Plans lang={lang} dict={dict.plans} />
          </Hours>
          <Courses lang={lang} dict={dict.courses} side={next()} />
          <Gallery lang={lang} dict={dict.gallery} side={next()} />
          {site.merch && <Merch dict={dict.merch} side={next()} />}
          <Contacts dict={dict.contacts} title={dict.nav.contacts} side={next()} />
        </main>
        <CrashPad backToTop={dict.nav.backToTop} />
      </div>
      <Footer lang={lang} dict={dict} />
    </>
  );
}
