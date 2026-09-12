import { useState } from "react";
import { z } from "zod";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUpdateCourse } from "@/hooks/useCourses";
import type { Course } from "@/api/courses";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  level: z.string().min(1, "Level is required"),
  duration_weeks: z.number().min(1, "Duration must be at least 1 week"),
  status: z.enum(["draft", "published"]),
});

type FormValues = z.infer<typeof schema>;

type EditCourseFormProps = {
  course: Course;
  onSuccess?: () => void;
};

export function EditCourseForm({ course, onSuccess }: EditCourseFormProps) {
  const updateCourse = useUpdateCourse();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: course.title, description: course.description, level: course.level, duration_weeks: course.duration_weeks, status: course.status },
  });

  const levelValue = useWatch({ control, name: "level" });
  const statusValue = useWatch({ control, name: "status" });

  async function onSubmit(values: FormValues) {
    setFormError(null);
    try {
      await updateCourse.mutateAsync({ id: course.id, data: { ...values, created_by: course.created_by } });
      onSuccess?.();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Failed to update course");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FieldGroup>
        {formError && <FieldError errors={[{ message: formError }]} />}
        <Field data-invalid={!!errors.title}>
          <FieldLabel htmlFor="title">Title</FieldLabel>
          <Input id="title" aria-invalid={!!errors.title} {...register("title")} />
          <FieldError errors={errors.title ? [errors.title] : []} />
        </Field>
        <Field data-invalid={!!errors.description}>
          <FieldLabel htmlFor="description">Description</FieldLabel>
          <Textarea id="description" aria-invalid={!!errors.description} {...register("description")} />
          <FieldError errors={errors.description ? [errors.description] : []} />
        </Field>
        <Field data-invalid={!!errors.level}>
          <FieldLabel>Level</FieldLabel>
          <Select value={levelValue} onValueChange={(v) => v && setValue("level", v)}>
            <SelectTrigger aria-invalid={!!errors.level}>
              <SelectValue placeholder="Select level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Beginner">Beginner</SelectItem>
              <SelectItem value="Intermediate">Intermediate</SelectItem>
              <SelectItem value="Advanced">Advanced</SelectItem>
            </SelectContent>
          </Select>
          <FieldError errors={errors.level ? [errors.level] : []} />
        </Field>
        <Field data-invalid={!!errors.duration_weeks}>
          <FieldLabel htmlFor="duration_weeks">Duration (weeks)</FieldLabel>
          <Input id="duration_weeks" type="number" min={1} aria-invalid={!!errors.duration_weeks} {...register("duration_weeks", { valueAsNumber: true })} />
          <FieldError errors={errors.duration_weeks ? [errors.duration_weeks] : []} />
        </Field>
        <Field>
          <FieldLabel>Status</FieldLabel>
          <Select value={statusValue} onValueChange={(v) => v && setValue("status", v as "draft" | "published")}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="published">Published</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Updating..." : "Update Course"}
        </Button>
      </FieldGroup>
    </form>
  );
}
