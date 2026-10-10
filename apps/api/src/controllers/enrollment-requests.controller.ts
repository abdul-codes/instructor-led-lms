import crypto from "crypto";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db/index.js";
import {
  classEnrollments,
  classes,
  courses,
  enrollmentRequests,
  passwordResetTokens,
  profiles,
} from "../db/schema.js";
import type { Request, Response } from "express";

export async function listRequests(_req: Request, res: Response) {
  const data = await db
    .select({
      id: enrollmentRequests.id,
      fullName: enrollmentRequests.fullName,
      email: enrollmentRequests.email,
      phone: enrollmentRequests.phone,
      message: enrollmentRequests.message,
      status: enrollmentRequests.status,
      courseId: enrollmentRequests.courseId,
      courseTitle: courses.title,
      studentId: enrollmentRequests.studentId,
      createdAt: enrollmentRequests.createdAt,
      reviewedAt: enrollmentRequests.reviewedAt,
    })
    .from(enrollmentRequests)
    .leftJoin(courses, eq(enrollmentRequests.courseId, courses.id))
    .orderBy(desc(enrollmentRequests.createdAt));
  return res.json(data);
}

const approveSchema = z.object({ classId: z.string().uuid() });

// Approve a request: assign the class, create (or link) the student account,
// enroll them, and mint a one-time invite token to set a password.
export async function approveRequest(req: Request, res: Response) {
  try {
    const { classId } = approveSchema.parse(req.body);

    const [request] = await db
      .select()
      .from(enrollmentRequests)
      .where(eq(enrollmentRequests.id, req.params.id as string))
      .limit(1);

    if (!request) {
      return res.status(404).json({ error: "Request not found" });
    }
    if (request.status !== "pending") {
      return res.status(400).json({ error: "This request has already been reviewed" });
    }

    const [classRow] = await db
      .select()
      .from(classes)
      .where(eq(classes.id, classId))
      .limit(1);

    if (!classRow) {
      return res.status(404).json({ error: "Class not found" });
    }
    if (classRow.courseId !== request.courseId) {
      return res.status(400).json({ error: "Selected class does not match the requested course" });
    }

    // Find or create the student account (no password yet — set via invite link)
    let [student] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.email, request.email))
      .limit(1);

    if (student && student.role !== "student") {
      return res.status(409).json({ error: "This email belongs to a non-student account" });
    }

    if (!student) {
      [student] = await db
        .insert(profiles)
        .values({
          email: request.email,
          fullName: request.fullName,
          role: "student",
          centerId: classRow.centerId,
          status: "active",
        })
        .returning();
    }

    // Enroll, avoiding duplicates
    const [existing] = await db
      .select()
      .from(classEnrollments)
      .where(
        and(
          eq(classEnrollments.classId, classId),
          eq(classEnrollments.studentId, student.id),
        ),
      )
      .limit(1);

    if (!existing) {
      await db.insert(classEnrollments).values({
        classId,
        studentId: student.id,
        status: "active",
      });
    }

    // One-time token the student uses to set their own password
    const token = crypto.randomBytes(32).toString("hex");
    await db.insert(passwordResetTokens).values({
      userId: student.id,
      token,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    await db
      .update(enrollmentRequests)
      .set({
        status: "approved",
        studentId: student.id,
        reviewedBy: req.user!.sub,
        reviewedAt: new Date(),
      })
      .where(eq(enrollmentRequests.id, request.id));

    const inviteUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    return res.json({ success: true, studentId: student.id, inviteUrl });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid input", details: err.errors });
    }
    console.error("Approve enrollment error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function rejectRequest(req: Request, res: Response) {
  try {
    const [updated] = await db
      .update(enrollmentRequests)
      .set({
        status: "rejected",
        reviewedBy: req.user!.sub,
        reviewedAt: new Date(),
      })
      .where(eq(enrollmentRequests.id, req.params.id as string))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: "Request not found" });
    }
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
}
