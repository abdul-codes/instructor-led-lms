DROP INDEX "submissions_quiz_student_idx";--> statement-breakpoint
ALTER TABLE "submissions" ADD COLUMN "attempt_number" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "submissions_quiz_student_attempt_idx" ON "submissions" USING btree ("quiz_id","student_id","attempt_number");--> statement-breakpoint
CREATE INDEX "submissions_quiz_student_idx" ON "submissions" USING btree ("quiz_id","student_id");