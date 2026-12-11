import Image from "next/image";
import { ArrowIcon } from "@/components/icons";
import { format } from "@/lib/i18n";
import type { PostView } from "@/types";

/**
 * A plain link to `#post-<slug>`: PostModal listens to the URL hash and opens
 * the post, so every post has a shareable URL and the card needs no JavaScript.
 */
export default function PostCard({
  post,
  labels,
}: {
  post: PostView;
  labels: { readMore: string; photos: string };
}) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border-2 border-ink bg-paper transition-transform duration-150 active:scale-[0.98]">
      <div className="relative aspect-[4/3] border-b-2 border-ink bg-wall-shade">
        {post.coverUrl && (
          <Image
            src={post.coverUrl}
            alt=""
            fill
            sizes="(min-width: 1024px) 16rem, (min-width: 640px) 45vw, 75vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        {post.images.length > 0 && (
          <span className="display absolute right-2.5 top-2.5 rounded-md border-2 border-ink bg-paper px-2 py-1 text-[0.65rem]">
            {format(labels.photos, { count: post.images.length })}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <time dateTime={post.dateTime} className="display-narrow text-xs text-orange">
          {post.date}
        </time>
        <h3 className="display mt-1.5 text-lg">
          <a href={`#post-${post.slug}`} className="after:absolute after:inset-0">
            {post.title}
          </a>
        </h3>
        {post.excerpt && <p className="mt-2 line-clamp-3 flex-1 text-sm text-muted">{post.excerpt}</p>}
        <span aria-hidden="true" className="display-narrow mt-3 inline-flex items-center gap-1.5 text-xs">
          {labels.readMore}
          <ArrowIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
}
