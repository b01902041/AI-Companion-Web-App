import { createClient, SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "./database.types";

export const cloudConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);
let client: SupabaseClient<Database> | undefined;
export function supabase() {
  if (!cloudConfigured)
    throw new Error("Account services have not been connected yet.");
  return (client ??= createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: "implicit",
      },
    },
  ));
}
export async function uploadPhoto(file: File, userId: string) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 5 * 1024 * 1024
  )
    throw new Error("Choose a JPG, PNG or WEBP photo under 5 MB.");
  const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[
    file.type
  ];
  const path = `${userId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase()
    .storage.from("companion-photos")
    .upload(path, file, { contentType: file.type });
  if (error)
    throw new Error("Your photo could not be uploaded. Please try again.");
  return path;
}
export async function photoUrl(path: string) {
  const { data, error } = await supabase()
    .storage.from("companion-photos")
    .createSignedUrl(path, 3600);
  if (error || !data)
    throw new Error("Your photos could not be loaded. Please try again.");
  return data.signedUrl;
}
