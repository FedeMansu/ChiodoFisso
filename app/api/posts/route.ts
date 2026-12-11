import { revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createPost, listPosts, POSTS_TAG } from "@/lib/posts";
import { errorResponse, parsePostInput, readJson } from "@/lib/validation";

/** Lists published posts with their photos. */
export async function GET() {
  return Response.json(await listPosts());
}

/** Creates a post. Requires `Authorization: Bearer <ADMIN_TOKEN>`. */
export async function POST(request: Request) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  try {
    const post = await createPost(parsePostInput(await readJson(request)));
    revalidateTag(POSTS_TAG, "max");
    return Response.json(post, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
