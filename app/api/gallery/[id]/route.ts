import { revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { deleteImage, GALLERY_TAG } from "@/lib/gallery";
import { parseId } from "@/lib/validation";

export async function DELETE(request: Request, ctx: RouteContext<"/api/gallery/[id]">) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  const id = parseId((await ctx.params).id);
  if (!id || !(await deleteImage(id))) {
    return Response.json({ error: "Image not found" }, { status: 404 });
  }
  revalidateTag(GALLERY_TAG, "max");
  return new Response(null, { status: 204 });
}
