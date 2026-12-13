// Vercel Node.js function entry point.
// All requests under /api/* are handled by the Express app, which serves the
// same routes it serves locally (it is already mounted at /api/*).
import app from "../src/app.js";

export default app;
