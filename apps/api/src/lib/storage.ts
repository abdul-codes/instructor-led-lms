import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

// Storage abstraction: local disk today, S3/R2 signed URLs later.
// All callers go through saveFile() so the swap is a one-file change.
const uploadDir =
  process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");

export interface SavedFile {
  // Public URL path served by the API (e.g. /uploads/<name>)
  url: string;
  // Random filename on disk (no user input preserved)
  filename: string;
  size: number;
}

// Persist a verified buffer to disk under a random name
export async function saveFile(
  buffer: Buffer,
  extension: string,
): Promise<SavedFile> {
  await fs.mkdir(uploadDir, { recursive: true });
  const filename = `${crypto.randomUUID()}.${extension}`;
  await fs.writeFile(path.join(uploadDir, filename), buffer);
  return { url: `/uploads/${filename}`, filename, size: buffer.length };
}
