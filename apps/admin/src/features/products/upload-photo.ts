import { createClient } from "@orderly/database/client";

/** Uploads directly to Storage from the browser; storage RLS scopes writes to the caller's own store folder. */
export async function uploadProductPhoto(file: File, storeId: string): Promise<string> {
  const supabase = createClient();
  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `${storeId}/${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage.from("product-photos").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw error;

  const { data } = supabase.storage.from("product-photos").getPublicUrl(path);
  return data.publicUrl;
}
