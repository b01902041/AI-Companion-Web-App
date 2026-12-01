import { NextResponse } from "next/server";
import sharp from "sharp";
import { drawCharacter } from "@/lib/character-art";
import { guestAIGuard, guestAIError } from "@/lib/guest-ai";
export const runtime = "nodejs";
export const maxDuration = 300;
export async function POST(request: Request) {
  const blocked = guestAIGuard(request);
  if (blocked) return blocked;
  let photo: Buffer;
  try {
    if (Number(request.headers.get("content-length")) > 3 * 1024 * 1024 + 16384)
      throw new Error();
    const form = await request.formData();
    const file = form.get("photo");
    if (
      !(file instanceof File) ||
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      !file.size ||
      file.size > 3 * 1024 * 1024
    )
      throw new Error();
    photo = Buffer.from(await file.arrayBuffer());
    const meta = await sharp(photo, { limitInputPixels: 40000000 }).metadata();
    if (
      !["jpeg", "png", "webp"].includes(meta.format || "") ||
      (meta.pages || 1) > 1
    )
      throw new Error();
  } catch {
    return NextResponse.json(
      { error: "Choose a JPG, PNG or WEBP photo under 3 MB." },
      { status: 400 },
    );
  }
  try {
    const png = await drawCharacter(photo);
    if (png.byteLength > 3500000) throw new Error("image_too_large");
    return new Response(new Uint8Array(png), {
      headers: { "Content-Type": "image/png", "Cache-Control": "no-store" },
    });
  } catch (error) {
    return guestAIError(error);
  }
}
