import OpenAI from "openai";
import { createClient } from "@supabase/supabase-js";
import { drawCharacter } from "@/lib/character-art";
import { NextResponse } from "next/server";
import type { Database } from "@/lib/database.types";

export const runtime = "nodejs";
export const maxDuration = 300;
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return fail("Character creation is not connected yet.", 503);
  const token = request.headers.get("authorization");
  if (!token?.startsWith("Bearer ")) return fail("Please sign in again.", 401);
  const db = createClient<Database>(url, key, {
    global: { headers: { Authorization: token } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: { user }, error: authError } = await db.auth.getUser(token.slice(7));
  if (authError || !user) return fail("Please sign in again.", 401);
  if (user.is_anonymous) return fail("Guest adventures use local demo replies. Sign in to use saved companions and AI.", 403);
  let buddyId: string;
  try {
    const body = await request.json();
    if (typeof body.buddyId !== "string" || !/^[0-9a-f-]{36}$/i.test(body.buddyId))
      return fail("Invalid buddy.", 400);
    buddyId = body.buddyId;
  } catch { return fail("Invalid buddy.", 400); }
  const { data: buddy } = await db.from("companion_buddies").select("*")
    .eq("id", buddyId).eq("user_id", user.id).single();
  if (!buddy) return fail("Buddy not found.", 404);
  const storage = db.storage.from("companion-photos");
  const result = async (artPath: string) => {
    const { data, error } = await storage.createSignedUrl(artPath, 3600);
    if (error) return fail("Your character is saved. Please reload to see it.", 503);
    return NextResponse.json({ image: data.signedUrl });
  };
  if (buddy.art_path) return result(buddy.art_path);
  if (!process.env.OPENAI_API_KEY) return fail("Image generation needs an OpenAI API key on this server. Your photo is saved; you can retry after setup.", 503);
  const jobId = crypto.randomUUID();
  const { data: claim, error: claimError } = await db.rpc("claim_character_art", { buddy_id: buddyId, job_id: jobId });
  if (claimError) return fail("Character creation could not start. Please retry.", 503);
  if (claim === "ready") {
    const { data } = await db.from("companion_buddies").select("art_path").eq("id", buddyId).single();
    return data?.art_path ? result(data.art_path) : fail("Please reload your buddy.", 409);
  }
  if (claim === "busy") return fail("Your character is still being drawn. Please wait a few minutes, then retry to load it.", 409);
  if (claim === "limit") return fail("Character creation is limited to 3 attempts per hour and 10 per day. Please try again later.", 429);
  if (claim !== "claimed") return fail("Buddy not found.", 404);
  let outputPath: string | undefined;
  let saved = false;
  try {
    // Download only this authenticated owner's stored photo, never a caller-provided URL.
    const { data: photo, error } = await storage.download(buddy.photo_path);
    if (error || !photo) throw new Error("photo_download");
    const png = await drawCharacter(Buffer.from(await photo.arrayBuffer()));
    outputPath = `${user.id}/characters/${buddyId}-${jobId}.png`;
    const upload = await storage.upload(outputPath, png, { contentType: "image/png", upsert: false });
    if (upload.error) throw new Error("image_upload");
    const update = await db.from("companion_buddies").update({ art_path: outputPath, art_status: "ready", art_job: null })
      .eq("id", buddyId).eq("art_job", jobId).select("id").single();
    if (update.error || !update.data) throw new Error("image_save");
    saved = true;
    return result(outputPath);
  } catch (error) {
    if (!saved && outputPath) await storage.remove([outputPath]);
    await db.from("companion_buddies").update({ art_status: "failed", art_job: null })
      .eq("id", buddyId).eq("art_job", jobId);
    const status = error instanceof OpenAI.APIError ? error.status : undefined;
    // Never expose provider responses, storage paths, or credentials to the browser/logs.
    if (status === 401 || status === 403) return fail("Image generation is not available for this OpenAI project. Ask the app owner to check the key and image-model access.", 503);
    if (status === 429) return fail("OpenAI’s image limit or billing quota was reached. Your photo is safe; please retry later.", 429);
    return fail("Your character could not be drawn this time. Your original photo, name and chats are saved. Please retry.", 502);
  }
}
