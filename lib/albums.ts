import "server-only";
import { intlLocale, pick, type Locale } from "@/lib/i18n";
import { getPosts } from "@/lib/posts";
import type { PostView } from "@/types";

/** Published posts, localized and ready for display (newest first). */
export async function getPostViews(lang: Locale): Promise<PostView[]> {
  const posts = await getPosts();
  const dateFormat = new Intl.DateTimeFormat(intlLocale[lang], {
    dateStyle: "long",
    timeZone: "Europe/Rome",
  });

  return posts.map((post) => {
    const title = pick(post.title, lang);
    return {
      slug: post.slug,
      title,
      excerpt: pick(post.excerpt, lang),
      paragraphs: pick(post.body, lang)
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean),
      coverUrl: post.coverUrl ?? post.images[0]?.url ?? null,
      date: dateFormat.format(new Date(post.publishedAt)),
      dateTime: post.publishedAt,
      images: post.images.map((image) => ({ url: image.url, alt: pick(image.alt, lang) || title })),
    };
  });
}
