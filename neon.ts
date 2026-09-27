import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  // Object storage bucket for lesson files and course materials.
  // public_read: objects are anonymously readable at the branch's storage
  // endpoint; writes still require the injected AWS_* credentials.
  buckets: {
    lecternassets: { access: "public_read" },
  },
});
