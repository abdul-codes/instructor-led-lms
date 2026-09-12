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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { useUpdateClass } from "@/hooks/useClasses";
import { useCourses } from "@/hooks/useCourses";
import { useCenters } from "@/hooks/useCenters";
import { useProfiles } from "@/hooks/useProfiles";
import { cn } from "@/lib/utils";
import type { Class } from "@/api/classes";

const schema = z.object({
  class_name: z.string().min(1, "Class name is required"),
  course_id: z.string().min(1, "Course is required"),
  center_id: z.string().min(1, "Center is required"),
  instructor_id: z.string().min(1, "Instructor is required"),
  start_date: z.string().min(1, "Start date is required"),
  status: z.string().min(1, "Status is required"),
});

type FormValues = z.infer<typeof schema>;

type EditClassFormProps = {
  classItem: Class;
  onSuccess?: () => void;
};

const statusOptions = [
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export function EditClassForm({ classItem, onSuccess }: EditClassFormProps) {
  const updateClass = useUpdateClass();
  const { data: courses = [] } = useCourses();
  const { data: centers = [] } = useCenters();
  const { data: allProfiles = [] } = useProfiles();
  const instructors = allProfiles.filter((p) => p.role === "instructor");
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      class_name: classItem.class_name,
      course_id: classItem.course_id,
      center_id: classItem.center_id,
      instructor_id: classItem.instructor_id,
      start_date: classItem.start_date,
      status: classItem.status,
    },
  });

  const courseValue = useWatch({ control, name: "course_id" });
  const centerValue = useWatch({ control, name: "center_id" });
  const instructorValue = useWatch({ control, name: "instructor_id" });
  const statusValue = useWatch({ control, name: "status" });

  async function onSubmit(values: FormValues) {
    setFormError(null);
    try {
      await updateClass.mutateAsync({ id: classItem.id, data: values });
      onSuccess?.();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Failed to update class");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FieldGroup>
        {formError && <FieldError errors={[{ message: formError }]} />}
        <Field data-invalid={!!errors.class_name}>
          <FieldLabel htmlFor="class_name">Class Name</FieldLabel>
          <Input id="class_name" aria-invalid={!!errors.class_name} {...register("class_name")} />
          <FieldError errors={errors.class_name ? [errors.class_name] : []} />
        </Field>
        <Field data-invalid={!!errors.course_id}>
          <FieldLabel>Course</FieldLabel>
          <Select value={courseValue} onValueChange={(v) => v && setValue("course_id", v)}>
            <SelectTrigger aria-invalid={!!errors.course_id}>
              <span className={cn(!courseValue && "text-muted-foreground")}>
                {courseValue ? courses.find((c) => c.id === courseValue)?.title ?? "Select course" : "Select course"}
              </span>
            </SelectTrigger>
            <SelectContent>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>{course.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError errors={errors.course_id ? [errors.course_id] : []} />
        </Field>
        <Field data-invalid={!!errors.center_id}>
          <FieldLabel>Center</FieldLabel>
          <Select value={centerValue} onValueChange={(v) => v && setValue("center_id", v)}>
            <SelectTrigger aria-invalid={!!errors.center_id}>
              <span className={cn(!centerValue && "text-muted-foreground")}>
                {centerValue ? centers.find((c) => c.id === centerValue)?.name ?? "Select center" : "Select center"}
              </span>
            </SelectTrigger>
            <SelectContent>
              {centers.map((center) => (
                <SelectItem key={center.id} value={center.id}>{center.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError errors={errors.center_id ? [errors.center_id] : []} />
        </Field>
        <Field data-invalid={!!errors.instructor_id}>
          <FieldLabel>Instructor</FieldLabel>
          <Select value={instructorValue} onValueChange={(v) => v && setValue("instructor_id", v)}>
            <SelectTrigger aria-invalid={!!errors.instructor_id}>
              <span className={cn(!instructorValue && "text-muted-foreground")}>
                {instructorValue ? instructors.find((i) => i.id === instructorValue)?.full_name ?? "Select instructor" : "Select instructor"}
              </span>
            </SelectTrigger>
            <SelectContent>
              {instructors.map((instructor) => (
                <SelectItem key={instructor.id} value={instructor.id}>{instructor.full_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError errors={errors.instructor_id ? [errors.instructor_id] : []} />
        </Field>
        <Field data-invalid={!!errors.start_date}>
          <FieldLabel htmlFor="start_date">Start Date</FieldLabel>
          <Input id="start_date" type="date" aria-invalid={!!errors.start_date} {...register("start_date")} />
          <FieldError errors={errors.start_date ? [errors.start_date] : []} />
        </Field>
        <Field>
          <FieldLabel>Status</FieldLabel>
          <Select value={statusValue} onValueChange={(v) => v && setValue("status", v)}>
            <SelectTrigger>
              <span className={cn(!statusValue && "text-muted-foreground")}>
                {statusOptions.find((s) => s.value === statusValue)?.label ?? "Select status"}
              </span>
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((s) => (
                <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Updating..." : "Update Class"}
        </Button>
      </FieldGroup>
    </form>
  );
}
