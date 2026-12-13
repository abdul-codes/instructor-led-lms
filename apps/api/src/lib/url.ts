import { z } from "zod";

// Zod's .url() accepts non-web protocols such as `javascript:` and `data:`.
// Everything stored as a link is rendered into an <a href>, so only allow http
// and https URLs.
export const httpUrlSchema = z
  .string()
  .url()
  .refine((value) => {
    try {
      const { protocol } = new URL(value);
      return protocol === "http:" || protocol === "https:";
    } catch {
      return false;
    }
  }, "Only http(s) URLs are allowed");
