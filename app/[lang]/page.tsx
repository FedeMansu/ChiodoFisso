import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PostModal from "@/components/PostModal";
import Contacts from "@/components/sections/Contacts";
import Courses from "@/components/sections/Courses";
import Facts from "@/components/sections/Facts";
import Gallery from "@/components/sections/Gallery";
import Hero from "@/components/sections/Hero";
import { Hours, NextEvent } from "@/components/sections/Info";
import Merch from "@/components/sections/Merch";
import Plans from "@/components/sections/Plans";
import Posts from "@/components/sections/Posts";
import ClimbingRoute from "@/components/wall/ClimbingRoute";
import CrashPad from "@/components/wall/CrashPad";
import type { Side } from "@/components/wall/Sign";
import { hasLocale } from "@/lib/i18n";
import { getPostViews } from "@/lib/postViews";
import { getDictionary } from "./dictionaries";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, posts] = await Promise.all([getDictionary(lang), getPostViews(lang)]);
  const [latest, ...older] = posts;

  // Signs alternate sides down the wall, starting on the left (the route starts on the right in the hero).
  // Optional signs (event, posts) may be missing, so sides are handed out in render order.
  let n = 0;
  const next = (): Side => (n++ % 2 === 0 ? "left" : "right");

  return (
    <>
      <Navbar lang={lang} labels={dict.nav} />
      {/* The wall: the route layer measures everything inside it */}
      <div className="relative flex-1 overflow-x-clip">
        <ClimbingRoute />
        <Hero dict={dict.hero} />
        <main className="pt-4">
          <Hours dict={dict.info} side={next()} />
          {latest && <NextEvent dict={dict.info} event={latest} side={next()} />}
          {older.length > 0 && <Posts dict={dict.blog} posts={older} side={next()} />}
          <Courses lang={lang} dict={dict.courses} side={next()} />
          <Plans lang={lang} dict={dict.plans} side={next()} />
          <Facts dict={dict.facts} side={next()} />
          <Gallery lang={lang} dict={dict.gallery} lightbox={dict.lightbox} side={next()} />
          <Merch dict={dict.merch} side={next()} />
          <Contacts dict={dict.contacts} title={dict.nav.contacts} side={next()} />
        </main>
        <CrashPad label={dict.footer.landed} />
      </div>
      <Footer dict={dict} lang={lang} />

      {/* Opens any post linked as #post-<slug>, from the event card or the list */}
      <PostModal posts={posts} labels={dict.blog} lightbox={dict.lightbox} />
    </>
  );
}
