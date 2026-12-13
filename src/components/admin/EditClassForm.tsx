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
  className: z.string().min(1, "Class name is required"),
  courseId: z.string().min(1, "Course is required"),
  centerId: z.string().min(1, "Center is required"),
  instructorId: z.string().min(1, "Instructor is required"),
  startDate: z.string().min(1, "Start date is required"),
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
      className: classItem.className,
      courseId: classItem.courseId,
      centerId: classItem.centerId,
      instructorId: classItem.instructorId,
      startDate: classItem.startDate,
      status: classItem.status,
    },
  });

  const courseValue = useWatch({ control, name: "courseId" });
  const centerValue = useWatch({ control, name: "centerId" });
  const instructorValue = useWatch({ control, name: "instructorId" });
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
        <Field data-invalid={!!errors.className}>
          <FieldLabel htmlFor="className">Class Name</FieldLabel>
          <Input id="className" aria-invalid={!!errors.className} {...register("className")} />
          <FieldError errors={errors.className ? [errors.className] : []} />
        </Field>
        <Field data-invalid={!!errors.courseId}>
          <FieldLabel>Course</FieldLabel>
          <Select value={courseValue} onValueChange={(v) => v && setValue("courseId", v)}>
            <SelectTrigger aria-invalid={!!errors.courseId}>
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
          <FieldError errors={errors.courseId ? [errors.courseId] : []} />
        </Field>
        <Field data-invalid={!!errors.centerId}>
          <FieldLabel>Center</FieldLabel>
          <Select value={centerValue} onValueChange={(v) => v && setValue("centerId", v)}>
            <SelectTrigger aria-invalid={!!errors.centerId}>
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
          <FieldError errors={errors.centerId ? [errors.centerId] : []} />
        </Field>
        <Field data-invalid={!!errors.instructorId}>
          <FieldLabel>Instructor</FieldLabel>
          <Select value={instructorValue} onValueChange={(v) => v && setValue("instructorId", v)}>
            <SelectTrigger aria-invalid={!!errors.instructorId}>
              <span className={cn(!instructorValue && "text-muted-foreground")}>
                {instructorValue ? instructors.find((i) => i.id === instructorValue)?.fullName ?? "Select instructor" : "Select instructor"}
              </span>
            </SelectTrigger>
            <SelectContent>
              {instructors.map((instructor) => (
                <SelectItem key={instructor.id} value={instructor.id}>{instructor.fullName}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError errors={errors.instructorId ? [errors.instructorId] : []} />
        </Field>
        <Field data-invalid={!!errors.startDate}>
          <FieldLabel htmlFor="startDate">Start Date</FieldLabel>
          <Input id="startDate" type="date" aria-invalid={!!errors.startDate} {...register("startDate")} />
          <FieldError errors={errors.startDate ? [errors.startDate] : []} />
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
