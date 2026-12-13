import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  jsonb,
  date,
  uniqueIndex,
  index,
  boolean,
} from "drizzle-orm/pg-core";

// --- Users ---
export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  fullName: text("full_name").notNull(),
  role: text("role").notNull(), // "admin" | "instructor" | "student"
  centerId: uuid("center_id").references(() => centers.id),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// --- Centers ---
export const centers = pgTable("centers", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  phone: text("phone").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// --- Courses ---
export const courses = pgTable("courses", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  level: text("level").notNull(), // "Beginner" | "Intermediate" | "Advanced"
  durationWeeks: integer("duration_weeks").notNull(),
  status: text("status").notNull().default("draft"), // "draft" | "published"
  createdBy: uuid("created_by")
    .references(() => profiles.id)
    .notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// --- Modules ---
export const modules = pgTable("modules", {
  id: uuid("id").primaryKey().defaultRandom(),
  courseId: uuid("course_id")
    .references(() => courses.id)
    .notNull(),
  title: text("title").notNull(),
  description: text("description"),
  sequenceOrder: integer("sequence_order").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// --- Lessons ---
export const lessons = pgTable("lessons", {
  id: uuid("id").primaryKey().defaultRandom(),
  moduleId: uuid("module_id")
    .references(() => modules.id)
    .notNull(),
  title: text("title").notNull(),
  contentType: text("content_type").notNull(), // "video"|"doc"|"slide"|"link"|"text"|"code"
  contentUrl: text("content_url"),
  contentBody: text("content_body"),
  weekNumber: integer("week_number").notNull(),
  sequenceOrder: integer("sequence_order").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// --- Quizzes ---
export const quizzes = pgTable("quizzes", {
  id: uuid("id").primaryKey().defaultRandom(),
  moduleId: uuid("module_id")
    .references(() => modules.id)
    .notNull(),
  title: text("title").notNull(),
  questions: jsonb("questions").notNull(), // Question[]
  passingScore: integer("passing_score").notNull(),
  timeLimit: integer("time_limit"), // minutes
  dueDate: date("due_date"),
  createdBy: uuid("created_by")
    .references(() => profiles.id)
    .notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// --- Classes ---
export const classes = pgTable("classes", {
  id: uuid("id").primaryKey().defaultRandom(),
  courseId: uuid("course_id")
    .references(() => courses.id)
    .notNull(),
  instructorId: uuid("instructor_id")
    .references(() => profiles.id)
    .notNull(),
  centerId: uuid("center_id")
    .references(() => centers.id)
    .notNull(),
  className: text("class_name").notNull(),
  startDate: date("start_date").notNull(),
  status: text("status").notNull().default("active"), // "active"|"completed"|"cancelled"
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// --- Class Enrollments ---
export const classEnrollments = pgTable("class_enrollments", {
  id: uuid("id").primaryKey().defaultRandom(),
  classId: uuid("class_id")
    .references(() => classes.id)
    .notNull(),
  studentId: uuid("student_id")
    .references(() => profiles.id)
    .notNull(),
  status: text("status").notNull().default("active"), // "active"|"dropped"|"completed"
  enrolledAt: timestamp("enrolled_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// --- Course Materials ---
export const courseMaterials = pgTable("course_materials", {
  id: uuid("id").primaryKey().defaultRandom(),
  classId: uuid("class_id")
    .references(() => classes.id)
    .notNull(),
  weekNumber: integer("week_number").notNull(),
  title: text("title").notNull(),
  fileUrl: text("file_url").notNull(),
  materialType: text("material_type").notNull(), // "pdf"|"video"|"slide"|"document"|"link"
  uploadedBy: uuid("uploaded_by")
    .references(() => profiles.id)
    .notNull(),
  uploadedAt: timestamp("uploaded_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// --- Submissions (unified from old submissions + quiz_submissions) ---
// One row per attempt: students may retake a quiz, so the unique key includes
// the attempt number. The best attempt determines the reported grade.
export const submissions = pgTable(
  "submissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    quizId: uuid("quiz_id")
      .references(() => quizzes.id)
      .notNull(),
    studentId: uuid("student_id")
      .references(() => profiles.id)
      .notNull(),
    attemptNumber: integer("attempt_number").notNull().default(1),
    answers: jsonb("answers").notNull(), // Record<string, string>
    score: integer("score"),
    passed: boolean("passed"),
    submittedAt: timestamp("submitted_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    gradedAt: timestamp("graded_at", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("submissions_quiz_student_attempt_idx").on(
      t.quizId,
      t.studentId,
      t.attemptNumber,
    ),
    index("submissions_quiz_student_idx").on(t.quizId, t.studentId),
  ],
);

// --- Password Reset Tokens ---
export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .references(() => profiles.id)
    .notNull(),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// --- Refresh Tokens ---
export const refreshTokens = pgTable("refresh_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .references(() => profiles.id)
    .notNull(),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// --- Enrollment Requests (public "enroll now" applications) ---
export const enrollmentRequests = pgTable("enrollment_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  courseId: uuid("course_id")
    .references(() => courses.id)
    .notNull(),
  message: text("message"),
  status: text("status").notNull().default("pending"), // "pending" | "approved" | "rejected"
  studentId: uuid("student_id").references(() => profiles.id),
  reviewedBy: uuid("reviewed_by").references(() => profiles.id),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// --- Types ---
export type Profile = typeof profiles.$inferSelect;
export type Center = typeof centers.$inferSelect;
export type Course = typeof courses.$inferSelect;
export type Module = typeof modules.$inferSelect;
export type Lesson = typeof lessons.$inferSelect;
export type Quiz = typeof quizzes.$inferSelect;
export type Class = typeof classes.$inferSelect;
export type ClassEnrollment = typeof classEnrollments.$inferSelect;
export type CourseMaterial = typeof courseMaterials.$inferSelect;
export type Submission = typeof submissions.$inferSelect;
export type EnrollmentRequest = typeof enrollmentRequests.$inferSelect;

export type Question = {
  id: string;
  type: "multiple_choice" | "short_answer" | "true_false" | "fill_in_blank";
  question: string;
  options?: string[];
  correct_answer: string;
  points: number;
};
