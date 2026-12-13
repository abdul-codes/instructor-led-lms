import rateLimit from "express-rate-limit";

// Strict limiter for credential endpoints (login, refresh, password reset).
// Session reads (`/me`) and token rotation (`/refresh`, `/logout`) are skipped:
// they happen during normal navigation and must not count as login attempts.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 attempts per IP per window
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip: (req) => ["/me", "/refresh", "/logout"].includes(req.path),
  message: { error: "Too many attempts, please try again later" },
});

// General API limiter
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later" },
});

// Strict limiter for public form submissions (enrollment requests)
export const publicFormLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many submissions, please try again later" },
});
