import { promises as fs } from "fs";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "public", "diary-media");

export async function saveInboundImageFiles(files: File[]): Promise<string[]> {
  if (!files.length) return [];
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const urls: string[] = [];

  for (const file of files) {
    const type = file.type || "";
    if (type && !type.startsWith("image/")) continue;
    const ext =
      type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpg";
    const name = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const buf = Buffer.from(await file.arrayBuffer());
    if (buf.length < 32) continue;
    await fs.writeFile(path.join(UPLOAD_DIR, name), buf);
    urls.push(`/diary-media/${name}`);
  }

  return urls;
}

export function collectFormFiles(form: FormData): File[] {
  const files: File[] = [];
  for (const [key, value] of form.entries()) {
    if (typeof value === "string") continue;
    if (
      key.startsWith("attachment") ||
      key === "file" ||
      key === "files" ||
      key === "image"
    ) {
      files.push(value);
    }
  }
  return files;
}
