import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { GraduationCap, ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { resetPassword } from "@/api/auth";

const schema = z.object({
  email: z.email("Enter a valid email address"),
});

type FormValues = z.infer<typeof schema>;

export function ForgotPasswordForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(values: FormValues) {
    setFormError(null);
    try {
      await resetPassword(values.email);
      setSent(true);
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Unable to send reset email"
      );
    }
  }

  if (sent) {
    return (
      <div className={cn("flex min-h-svh", className)} {...props}>
        <div className="flex flex-1 flex-col justify-center px-6 py-12 lg:px-12 xl:px-20">
          <div className="mx-auto w-full max-w-md">
            <div className="flex items-center gap-2.5 font-medium mb-12">
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <GraduationCap className="size-5" />
              </div>
              <span className="text-xl font-bold">Lectern</span>
            </div>

            <div className="flex flex-col items-center text-center gap-5">
              <div className="flex size-14 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-500/10">
                <CheckCircle2 className="size-7 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl font-bold">Check your email</h1>
                <p className="text-sm text-muted-foreground">
                  We sent a password reset link to your email address. Click the
                  link to set a new password.
                </p>
              </div>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-sm text-primary hover:underline mt-2"
              >
                <ArrowLeft className="size-4" />
                Back to sign in
              </Link>
            </div>
          </div>
        </div>

        <div className="relative hidden w-1/2 bg-muted lg:block">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex flex-col items-center gap-6 text-muted-foreground/30 max-w-xs text-center px-8">
              <GraduationCap className="size-24" />
              <div>
                <p className="text-lg font-semibold text-muted-foreground/50">Learning Management System</p>
                <p className="text-sm text-muted-foreground/40 mt-1">Instructor-led training platform</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex min-h-svh", className)} {...props}>
      <div className="flex flex-1 flex-col justify-center px-6 py-12 lg:px-12 xl:px-20">
        <div className="mx-auto w-full max-w-md">
          <div className="flex items-center gap-2.5 font-medium mb-12">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <GraduationCap className="size-5" />
            </div>
            <span className="text-xl font-bold">Lectern</span>
          </div>

          <div className="space-y-2 mb-8">
            <h1 className="text-2xl font-bold tracking-tight">Reset your password</h1>
            <p className="text-sm text-muted-foreground">
              Enter your email and we&apos;ll send you a reset link.
            </p>
          </div>

          {formError && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="size-4" />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <form
            className="flex flex-col gap-5"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <FieldGroup>
              <Field data-invalid={!!errors.email}>
                <FieldLabel htmlFor="email">Email address</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  aria-invalid={!!errors.email}
                  {...register("email")}
                />
                <FieldError errors={errors.email ? [errors.email] : []} />
              </Field>
              <Field>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Sending..." : "Send reset link"}
                </Button>
              </Field>
            </FieldGroup>
          </form>

          <p className="text-sm text-center mt-8 text-muted-foreground">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
            >
              <ArrowLeft className="size-3.5" />
              Back to sign in
            </Link>
          </p>
        </div>
      </div>

      <div className="relative hidden w-1/2 bg-muted lg:block">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex flex-col items-center gap-6 text-muted-foreground/30 max-w-xs text-center px-8">
            <GraduationCap className="size-24" />
            <div>
              <p className="text-lg font-semibold text-muted-foreground/50">Learning Management System</p>
              <p className="text-sm text-muted-foreground/40 mt-1">Instructor-led training platform</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
