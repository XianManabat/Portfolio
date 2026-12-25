// browser helpers for the /nimda forms. Both throw an Error with a message the form can show.
import { supabase } from "@/lib/supabase";

// sends JSON to one of our routes and gives back the answer
export async function sendJson(url: string, method: "POST" | "PUT" | "DELETE", body: object) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  // session expired: stay on the page, so the text you typed isn't lost
  if (res.status === 401) throw new Error("Your login expired. Log in again in another tab, then retry here.");
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Could not save. Try again.");
  return data;
}

// sends a file straight to Supabase Storage and gives back its new name
export async function uploadFile(file: File): Promise<string> {
  const { path, token } = await sendJson("/api/upload", "POST", { name: file.name });
  // browsers don't know the .glb type, so we name it
  const contentType = path.endsWith(".glb") ? "model/gltf-binary" : file.type;
  const { error } = await supabase.storage.from("uploads").uploadToSignedUrl(path, token, file, { contentType });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  return path;
}
