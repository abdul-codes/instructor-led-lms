import multer from "multer";
import { fileTypeFromBuffer } from "file-type";
import path from "node:path";
import { saveFile } from "../lib/storage.js";
import type { Request, Response } from "express";

// Max upload size (bytes), configurable via env
const MAX_FILE_SIZE = Number(process.env.MAX_UPLOAD_MB || 25) * 1024 * 1024;

// Allowed extensions mapped to their expected MIME types.
// Extension alone is NOT trusted — magic bytes are verified below.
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

// Keep uploads in memory for verification; only verified bytes hit disk
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
});

export async function uploadFile(req: Request, res: Response) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file provided" });
    }

    // 1. Extension whitelist (client filename is never used for storage)
    const ext = path
      .extname(req.file.originalname)
      .toLowerCase()
      .replace(".", "");
    const expectedMimes = ALLOWED_TYPES[ext];
    if (!expectedMimes) {
      return res.status(400).json({ error: "File type not allowed" });
    }

    // 2. Declared MIME must match the extension
    if (!expectedMimes.includes(req.file.mimetype)) {
      return res.status(400).json({ error: "MIME type mismatch" });
    }

    // 3. Magic-byte sniffing: detected type must match declared type
    const detected = await fileTypeFromBuffer(req.file.buffer);
    if (!detected || !expectedMimes.includes(detected.mime)) {
      return res
        .status(400)
        .json({ error: "File content does not match its type" });
    }

    // 4. Persist under a random name (no user input in the path)
    const saved = await saveFile(req.file.buffer, ext);
    return res.status(201).json(saved);
  } catch (err) {
    // Multer size-limit errors surface here
    if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ error: "File too large" });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
}
