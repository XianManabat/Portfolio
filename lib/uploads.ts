// SERVER ONLY: file helpers for the routes that use the public "uploads" bucket.
import { getDb } from "@/lib/auth";

export const BUCKET = "uploads";

// file types each part of the site accepts
export const IMAGES = ["png", "jpg", "jpeg", "webp"];
export const PROJECT_FILES = [...IMAGES, "glb"];
export const CERTIFICATE_FILES = [...IMAGES, "pdf"];
export const RESUME_FILES = ["pdf"];

// "photo.PNG" -> "png"
export function getExtension(name: string) {
  return name.split(".").pop()?.toLowerCase() ?? "";
}

// true only for names made by /api/upload (random id + allowed type)
export function isUploadedFile(name: unknown, allowed: string[]): name is string {
  return typeof name === "string" && /^[0-9a-f-]{36}\.[a-z]+$/.test(name) && allowed.includes(getExtension(name));
}

// file name -> public link; no file = ""
export function getFileUrl(file: string) {
  return file ? getDb().storage.from(BUCKET).getPublicUrl(file).data.publicUrl : "";
}

// deletes a file nobody uses anymore; a failure is only logged, because the row is already saved
export async function removeFile(file: string) {
  if (!file) return;
  const { error } = await getDb().storage.from(BUCKET).remove([file]);
  if (error) console.error("remove file failed:", error.message);
}
