import { revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { deletePost, getPostById, POSTS_TAG, updatePost } from "@/lib/posts";
import { errorResponse, parseId, parsePostInput, readJson } from "@/lib/validation";

const notFound = () => Response.json({ error: "Post not found" }, { status: 404 });

export async function GET(_request: Request, ctx: RouteContext<"/api/posts/[id]">) {
  const id = parseId((await ctx.params).id);
  const post = id && (await getPostById(id));
  return post ? Response.json(post) : notFound();
}

/** Updates the fields sent. Sending `images` replaces all of the post's photos. */
export async function PUT(request: Request, ctx: RouteContext<"/api/posts/[id]">) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  const id = parseId((await ctx.params).id);
  if (!id) return notFound();
  try {
    const post = await updatePost(id, parsePostInput(await readJson(request), true));
    if (!post) return notFound();
    revalidateTag(POSTS_TAG, "max");
    return Response.json(post);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, ctx: RouteContext<"/api/posts/[id]">) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  const id = parseId((await ctx.params).id);
  if (!id || !(await deletePost(id))) return notFound();
  revalidateTag(POSTS_TAG, "max");
  return new Response(null, { status: 204 });
}
