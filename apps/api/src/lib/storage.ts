import crypto from "node:crypto";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Neon Object Storage is S3-compatible. The credentials and endpoint are
// injected into the environment by `neon env pull` / `neon deploy`
// (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3, AWS_REGION).
const endpoint = process.env.AWS_ENDPOINT_URL_S3;
const bucket = process.env.STORAGE_BUCKET || "lecternassets";

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  endpoint,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
  // Required for custom S3 endpoints; Neon uses path-style addressing.
  forcePathStyle: true,
  // Without this, recent AWS SDKs embed a checksum computed from an empty body
  // in presigned PUT URLs, which then rejects uploads with real content.
  requestChecksumCalculation: "WHEN_REQUIRED",
});

export interface PresignedUpload {
  uploadUrl: string;
  key: string;
  url: string;
}

// Object keys are always server-generated, never derived from client input.
export function buildObjectKey(extension: string): string {
  return `uploads/${crypto.randomUUID()}.${extension}`;
}

export async function createPresignedUpload(
  key: string,
  contentType: string,
  expiresInSeconds = 300,
): Promise<PresignedUpload> {
  const uploadUrl = await getSignedUrl(
    s3,
    new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType }),
    { expiresIn: expiresInSeconds },
  );
  return { uploadUrl, key, url: publicUrl(key) };
}

// Buckets declared `public_read` serve objects anonymously at the branch's
// storage endpoint (path-style: <endpoint>/<bucket>/<key>).
export function publicUrl(key: string): string {
  return `${endpoint}/${bucket}/${key}`;
}
