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
import { useCreateCourse } from "@/hooks/useCourses";
import { useAuth } from "@/auth/useAuth";
import { toast } from "sonner";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  level: z.string().min(1, "Level is required"),
  duration_weeks: z.number().min(1, "Duration must be at least 1 week"),
  status: z.enum(["draft", "published"]),
});

type FormValues = z.infer<typeof schema>;

type CreateCourseFormProps = {
  onSuccess?: () => void;
};

export function CreateCourseForm({ onSuccess }: CreateCourseFormProps) {
  const createCourse = useCreateCourse();
  const { profile } = useAuth();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", description: "", level: "", duration_weeks: 1, status: "draft" },
  });

  const levelValue = useWatch({ control, name: "level" });
  const statusValue = useWatch({ control, name: "status" });

  async function onSubmit(values: FormValues) {
    try {
      const payload = { ...values, created_by: profile?.id ?? "" };
      await createCourse.mutateAsync(payload);
      reset();
      toast.success("Course created successfully");
      onSuccess?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create course");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FieldGroup>
        <Field data-invalid={!!errors.title}>
          <FieldLabel htmlFor="title">Title</FieldLabel>
          <Input id="title" placeholder="Enter course title" aria-invalid={!!errors.title} {...register("title")} />
          <FieldError errors={errors.title ? [errors.title] : []} />
        </Field>
        <Field data-invalid={!!errors.description}>
          <FieldLabel htmlFor="description">Description</FieldLabel>
          <Textarea id="description" placeholder="Describe the course..." aria-invalid={!!errors.description} {...register("description")} />
          <FieldError errors={errors.description ? [errors.description] : []} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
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
        </div>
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
          {isSubmitting ? "Creating..." : "Create Course"}
        </Button>
      </FieldGroup>
    </form>
  );
}
