import { z } from "zod";
import { apiFetch, apiList } from "../lib/apiFetch";

export const LessonSchema = z.object({
  id: z.string(),
  moduleId: z.string(),
  title: z.string(),
  contentType: z.enum(["video", "doc", "slide", "link", "text", "code"]),
  contentUrl: z.string().nullable(),
  contentBody: z.string().nullable(),
  weekNumber: z.number(),
  sequenceOrder: z.number(),
  createdAt: z.string(),
});

export type Lesson = z.infer<typeof LessonSchema>;

function toLesson(raw: Record<string, unknown>): Lesson {
  return LessonSchema.parse(raw);
}

export async function getLessonsByModule(moduleId: string): Promise<Lesson[]> {
  return apiList(`/api/modules/${moduleId}/lessons`, toLesson);
}

export async function getLessonsByCourse(courseId: string): Promise<Lesson[]> {
  return apiList(`/api/lessons/by-course/${courseId}`, toLesson);
}

export async function getLessonById(id: string): Promise<Lesson> {
  const data = await apiFetch<Record<string, unknown>>(`/api/lessons/${id}`);
  return toLesson(data);
}

export async function createLesson(lesson: Omit<Lesson, "id" | "createdAt">): Promise<Lesson> {
  const data = await apiFetch<Record<string, unknown>>(
    `/api/modules/${lesson.moduleId}/lessons`,
    {
      method: "POST",
      body: JSON.stringify({
        title: lesson.title,
        contentType: lesson.contentType,
        contentUrl: lesson.contentUrl,
        contentBody: lesson.contentBody,
        weekNumber: lesson.weekNumber,
        sequenceOrder: lesson.sequenceOrder,
      }),
    },
  );
  return toLesson(data);
}

export async function updateLesson(id: string, lesson: Partial<Omit<Lesson, "id" | "createdAt">>): Promise<Lesson> {
  const body: Record<string, unknown> = {};
  if (lesson.title !== undefined) body.title = lesson.title;
  if (lesson.contentType !== undefined) body.contentType = lesson.contentType;
  if (lesson.contentUrl !== undefined) body.contentUrl = lesson.contentUrl;
  if (lesson.contentBody !== undefined) body.contentBody = lesson.contentBody;
  if (lesson.weekNumber !== undefined) body.weekNumber = lesson.weekNumber;
  if (lesson.sequenceOrder !== undefined) body.sequenceOrder = lesson.sequenceOrder;

  const data = await apiFetch<Record<string, unknown>>(`/api/lessons/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  return toLesson(data);
}

export async function deleteLesson(id: string): Promise<void> {
  await apiFetch(`/api/lessons/${id}`, { method: "DELETE" });
}
