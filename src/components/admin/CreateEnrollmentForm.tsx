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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { useCreateEnrollment } from "@/hooks/useEnrollments";
import { useClasses } from "@/hooks/useClasses";
import { useStudents } from "@/hooks/useProfiles";
import { useAuth } from "@/auth/useAuth";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const schema = z.object({
  class_id: z.string().min(1, "Class is required"),
  student_id: z.string().min(1, "Student is required"),
  status: z.enum(["active", "dropped", "completed"]),
});

type FormValues = z.infer<typeof schema>;

type CreateEnrollmentFormProps = {
  onSuccess?: () => void;
  defaultClassId?: string;
};

const statusOptions = [
  { value: "active", label: "Active" },
  { value: "dropped", label: "Dropped" },
  { value: "completed", label: "Completed" },
];

export function CreateEnrollmentForm({ onSuccess, defaultClassId }: CreateEnrollmentFormProps) {
  const createEnrollment = useCreateEnrollment();
  const { profile } = useAuth();
  const { data: classes = [] } = useClasses();
  const { data: students = [] } = useStudents(profile?.center_id);

  const {
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { class_id: defaultClassId ?? "", student_id: "", status: "active" },
  });

  const classValue = useWatch({ control, name: "class_id" });
  const studentValue = useWatch({ control, name: "student_id" });
  const statusValue = useWatch({ control, name: "status" });

  async function onSubmit(values: FormValues) {
    try {
      await createEnrollment.mutateAsync(values);
      reset({ class_id: defaultClassId ?? "", student_id: "", status: "active" });
      toast.success("Student enrolled successfully");
      onSuccess?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create enrollment");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FieldGroup>
        {!defaultClassId && (
          <Field data-invalid={!!errors.class_id}>
            <FieldLabel>Class</FieldLabel>
            <Select value={classValue} onValueChange={(v) => v && setValue("class_id", v)}>
              <SelectTrigger aria-invalid={!!errors.class_id}>
                <span className={cn(!classValue && "text-muted-foreground")}>
                  {classValue ? classes.find((c) => c.id === classValue)?.class_name ?? "Select class" : "Select class"}
                </span>
              </SelectTrigger>
              <SelectContent>
                {classes.map((cls) => (
                  <SelectItem key={cls.id} value={cls.id}>{cls.class_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError errors={errors.class_id ? [errors.class_id] : []} />
          </Field>
        )}
        <Field data-invalid={!!errors.student_id}>
          <FieldLabel>Student</FieldLabel>
          <Select value={studentValue} onValueChange={(v) => v && setValue("student_id", v)}>
            <SelectTrigger aria-invalid={!!errors.student_id}>
              <span className={cn(!studentValue && "text-muted-foreground")}>
                {studentValue ? students.find((s) => s.id === studentValue)?.full_name ?? "Select student" : "Select student"}
              </span>
            </SelectTrigger>
            <SelectContent>
              {students.map((student) => (
                <SelectItem key={student.id} value={student.id}>{student.full_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError errors={errors.student_id ? [errors.student_id] : []} />
        </Field>
        <Field>
          <FieldLabel>Status</FieldLabel>
          <Select value={statusValue} onValueChange={(v) => v && setValue("status", v as "active" | "dropped" | "completed")}>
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
          {isSubmitting ? "Enrolling..." : "Enroll Student"}
        </Button>
      </FieldGroup>
    </form>
  );
}
