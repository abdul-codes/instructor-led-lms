import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import pinoHttp from "pino-http";
import path from "node:path";

// Route imports
import authRoutes from "./routes/auth.js";
import centerRoutes from "./routes/centers.js";
import courseRoutes from "./routes/courses.js";
import moduleRoutes from "./routes/modules.js";
import lessonRoutes from "./routes/lessons.js";
import quizRoutes from "./routes/quizzes.js";
import classRoutes from "./routes/classes.js";
import enrollmentRoutes from "./routes/enrollments.js";
import materialRoutes from "./routes/materials.js";
import profileRoutes from "./routes/profiles.js";
import submissionRoutes from "./routes/submissions.js";
import adminRoutes from "./routes/admin.js";
import uploadRoutes from "./routes/uploads.js";
import aiRoutes from "./routes/ai.js";
import { logger } from "./lib/logger.js";
import { apiLimiter, authLimiter } from "./middleware/rateLimit.js";

const app = express();
const PORT = process.env.PORT || 3001;

// Trust proxy headers when behind a reverse proxy / PaaS (needed for
// express-rate-limit to identify clients correctly)
app.set("trust proxy", 1);

// --- Middleware ---
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true,
  }),
);
// Cap JSON body size to blunt oversized-payload abuse
app.use(express.json({ limit: "1mb" }));
app.use(pinoHttp({ logger }));

// --- Health check (unlimited, for load balancers) ---
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Serve verified uploads from local disk (swap for S3/R2 signed URLs later)
const uploadDir =
  process.env.UPLOAD_DIR || path.join(process.cwd(), "uploads");
app.use("/uploads", express.static(uploadDir, { maxAge: "7d" }));

// --- Routes ---
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api", apiLimiter);
app.use("/api/centers", centerRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/courses/:courseId/modules", moduleRoutes);
app.use("/api/modules", moduleRoutes);
app.use("/api/modules/:moduleId/lessons", lessonRoutes);
app.use("/api/lessons", lessonRoutes);
app.use("/api/modules/:moduleId/quizzes", quizRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/classes/:classId/materials", materialRoutes);
app.use("/api/materials", materialRoutes);
app.use("/api/profiles", profileRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/ai", aiRoutes);

// --- 404 handler ---
app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

// --- Error handler ---
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    logger.error({ err }, "Unhandled error");
    res.status(500).json({ error: "Internal server error" });
  },
);

// --- Start server ---
app.listen(PORT, () => {
  logger.info(`API server running on http://localhost:${PORT}`);
});

export default app;
