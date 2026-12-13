import { useEffect, useState } from "react";
import { z } from "zod";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheckBig } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { usePublicCourses, useSubmitEnrollmentRequest } from "@/hooks/usePublicCourses";
import { cn } from "@/lib/utils";

const schema = z.object({
  fullName: z.string().min(2, "Enter your full name"),
  email: z.email("Enter a valid email address"),
  phone: z.string().optional(),
  courseId: z.string().min(1, "Choose a course"),
  message: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export function EnrollDialog({
  open,
  onOpenChange,
  defaultCourseId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultCourseId?: string;
}) {
  const { data: courses = [], isLoading } = usePublicCourses();
  const submit = useSubmitEnrollmentRequest();
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      courseId: defaultCourseId ?? "",
      message: "",
    },
  });

  const courseValue = useWatch({ control, name: "courseId" });

  // Preselect the first course once the catalog loads (if none chosen).
  useEffect(() => {
    if (!courseValue && courses.length > 0) {
      setValue("courseId", courses[0].id);
    }
  }, [courses, courseValue, setValue]);

  async function onSubmit(values: FormValues) {
    try {
      await submit.mutateAsync({
        fullName: values.fullName,
        email: values.email,
        phone: values.phone || null,
        courseId: values.courseId,
        message: values.message || null,
      });
      setDone(true);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not submit your request",
      );
    }
  }

  function handleOpenChange(next: boolean) {
    onOpenChange(next);
    if (!next) {
      setDone(false);
      reset();
    }
  }

  const selectedCourse = courses.find((c) => c.id === courseValue);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Enroll in a course</DialogTitle>
        </DialogHeader>

        {done ? (
          <div className="flex flex-col items-center gap-3 py-4 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <CircleCheckBig className="size-6" />
            </span>
            <div>
              <p className="font-medium">Request received</p>
              <p className="mt-1 text-sm text-muted-foreground">
                An administrator will review your enrollment and send your login
                details. Keep an eye on your email.
              </p>
            </div>
            <Button className="mt-2" onClick={() => handleOpenChange(false)}>
              Done
            </Button>
          </div>
        ) : isLoading ? (
          <div className="flex justify-center py-8">
            <Spinner className="size-6" />
          </div>
        ) : courses.length === 0 ? (
          <p className="py-4 text-sm text-muted-foreground">
            No courses are open for enrollment right now. Please check back soon.
          </p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FieldGroup>
              <Field data-invalid={!!errors.fullName}>
                <FieldLabel htmlFor="enroll-name">Full name</FieldLabel>
                <Input
                  id="enroll-name"
                  placeholder="Your name"
                  aria-invalid={!!errors.fullName}
                  {...register("fullName")}
                />
                <FieldError errors={errors.fullName ? [errors.fullName] : []} />
              </Field>

              <Field data-invalid={!!errors.email}>
                <FieldLabel htmlFor="enroll-email">Email</FieldLabel>
                <Input
                  id="enroll-email"
                  type="email"
                  placeholder="you@example.com"
                  aria-invalid={!!errors.email}
                  {...register("email")}
                />
                <FieldError errors={errors.email ? [errors.email] : []} />
              </Field>

              <Field data-invalid={!!errors.phone}>
                <FieldLabel htmlFor="enroll-phone">
                  Phone <span className="text-muted-foreground">(optional)</span>
                </FieldLabel>
                <Input
                  id="enroll-phone"
                  placeholder="+1 555 000 0000"
                  {...register("phone")}
                />
              </Field>

              <Field data-invalid={!!errors.courseId}>
                <FieldLabel>Course</FieldLabel>
                <Select
                  value={courseValue}
                  onValueChange={(v) => v && setValue("courseId", v, { shouldValidate: true })}
                >
                  <SelectTrigger aria-invalid={!!errors.courseId}>
                    <span className={cn(!courseValue && "text-muted-foreground")}>
                      {selectedCourse?.title ?? "Select a course"}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((course) => (
                      <SelectItem key={course.id} value={course.id}>
                        {course.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldError errors={errors.courseId ? [errors.courseId] : []} />
              </Field>

              <Field data-invalid={!!errors.message}>
                <FieldLabel htmlFor="enroll-message">
                  Message <span className="text-muted-foreground">(optional)</span>
                </FieldLabel>
                <Textarea
                  id="enroll-message"
                  rows={3}
                  placeholder="Preferred start date, questions, anything else…"
                  {...register("message")}
                />
              </Field>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Submitting…" : "Submit enrollment request"}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                An administrator reviews every request and assigns your class.
              </p>
            </FieldGroup>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function EnrollButton({
  courseId,
  children = "Enroll",
  variant = "default",
  size = "default",
  className,
}: {
  courseId?: string;
  children?: React.ReactNode;
  variant?: React.ComponentProps<typeof Button>["variant"];
  size?: React.ComponentProps<typeof Button>["size"];
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={() => setOpen(true)}
      >
        {children}
      </Button>
      <EnrollDialog open={open} onOpenChange={setOpen} defaultCourseId={courseId} />
    </>
  );
}
