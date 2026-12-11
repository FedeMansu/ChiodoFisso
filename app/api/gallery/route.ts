import { revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { addImage, GALLERY_TAG, listGalleryImages } from "@/lib/gallery";
import { errorResponse, parseGalleryInput, readJson } from "@/lib/validation";

export async function GET() {
  return Response.json(await listGalleryImages());
}

/** Adds a photo to the gallery. Requires `Authorization: Bearer <ADMIN_TOKEN>`. */
export async function POST(request: Request) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  try {
    const image = await addImage(parseGalleryInput(await readJson(request)));
    revalidateTag(GALLERY_TAG, "max");
    return Response.json(image, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
