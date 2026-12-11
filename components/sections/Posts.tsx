import type { Dictionary } from "@/app/[lang]/dictionaries";
import PostCard from "@/components/PostCard";
import Sign, { type Side } from "@/components/wall/Sign";
import type { PostView } from "@/types";

/** "Eventi e novità": every post except the one featured as the next event. Swipe on phones. */
export default function Posts({ dict, posts, side }: { dict: Dictionary["blog"]; posts: PostView[]; side: Side }) {
  if (posts.length === 0) return null;

  return (
    <Sign id="blog" side={side} grade="5c" tape="var(--teal)" title={dict.title}>
      <ul className="swipe">
        {posts.map((post) => (
          <li key={post.slug} className="w-[78%] sm:w-[46%] lg:w-[31%]">
            <PostCard post={post} labels={dict} />
          </li>
        ))}
      </ul>
    </Sign>
  );
}
