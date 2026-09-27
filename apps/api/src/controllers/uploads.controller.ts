import path from "node:path";
import { z } from "zod";
import { buildObjectKey, createPresignedUpload } from "../lib/storage.js";
import type { Request, Response } from "express";

// Max upload size (bytes), configurable via env
const MAX_FILE_SIZE = Number(process.env.MAX_UPLOAD_MB || 25) * 1024 * 1024;

// Allowed extensions mapped to their expected MIME types. Files upload straight
// from the browser to object storage, so bytes never pass through the API and
// magic-byte sniffing isn't possible — the declared type is checked instead.
const ALLOWED_TYPES: Record<string, string[]> = {
  pdf: ["application/pdf"],
  png: ["image/png"],
  jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"],
  webp: ["image/webp"],
  gif: ["image/gif"],
  mp4: ["video/mp4"],
  webm: ["video/webm"],
  mp3: ["audio/mpeg"],
  pptx: [
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ],
  docx: [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  xlsx: [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ],
  zip: ["application/zip"],
  txt: ["text/plain"],
};

const presignSchema = z.object({
  filename: z.string().min(1).max(255),
  contentType: z.string().min(1).max(255),
  size: z.number().int().positive(),
});

export async function presignUpload(req: Request, res: Response) {
  try {
    const { filename, contentType, size } = presignSchema.parse(req.body);

    // 1. Extension whitelist (client filename is never used for storage)
    const ext = path
      .extname(filename)
      .toLowerCase()
      .replace(".", "");
    const expectedMimes = ALLOWED_TYPES[ext];
    if (!expectedMimes) {
      return res.status(400).json({ error: "File type not allowed" });
    }

    // 2. Declared MIME must match the extension
    if (!expectedMimes.includes(contentType)) {
      return res.status(400).json({ error: "MIME type mismatch" });
    }

    // 3. Size cap
    if (size > MAX_FILE_SIZE) {
      return res.status(413).json({ error: "File too large" });
    }

    // 4. Hand back a short-lived URL the browser PUTs the file to directly
    const upload = await createPresignedUpload(buildObjectKey(ext), contentType);
    return res.status(201).json(upload);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    console.error("Presign error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
