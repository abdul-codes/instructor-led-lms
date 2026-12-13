import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { KeyRound, UserRound } from "lucide-react";

import { ProtectedRoute } from "@/auth/ProtectedRoute";
import { useAuth } from "@/auth/useAuth";
import { AppShell } from "@/components/shared/AppShell";
import { PageHeader } from "@/components/shared/PageHeader";
import { changePassword } from "@/api/auth";
import { updateMyProfile } from "@/api/profiles";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
});

const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(120),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z.string().min(8, "Use at least 8 characters"),
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

function SettingsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin", "instructor", "student"]}>
      <AppShell>
        <SettingsContent />
      </AppShell>
    </ProtectedRoute>
  );
}

function SettingsContent() {
  const { profile, updateProfile } = useAuth();

  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: profile?.fullName ?? "" },
  });

  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  // Keep the name field in sync once the profile finishes loading.
  useEffect(() => {
    profileForm.reset({ fullName: profile?.fullName ?? "" });
  }, [profile?.fullName, profileForm]);

  async function onSaveProfile(values: z.infer<typeof profileSchema>) {
    try {
      const updated = await updateMyProfile(values.fullName);
      updateProfile(updated);
      toast.success("Profile updated");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update profile",
      );
    }
  }

  async function onChangePassword(values: z.infer<typeof passwordSchema>) {
    try {
      await changePassword(values.currentPassword, values.newPassword);
      passwordForm.reset();
      toast.success("Password changed");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not change password",
      );
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your profile and password"
        breadcrumbs={[{ label: "Settings" }]}
      />

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <UserRound className="size-4 text-muted-foreground" />
            <CardTitle className="text-base">Profile</CardTitle>
          </div>
          <CardDescription>
            This is the name shown to admins, instructors, and students.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={profileForm.handleSubmit(onSaveProfile)}
            className="space-y-4"
            noValidate
          >
            <FieldGroup>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {profile?.email}
                </span>
                <Badge variant="secondary" className="capitalize">
                  {profile?.role}
                </Badge>
              </div>

              <Field data-invalid={!!profileForm.formState.errors.fullName}>
                <FieldLabel htmlFor="settings-full-name">Full name</FieldLabel>
                <Input
                  id="settings-full-name"
                  aria-invalid={!!profileForm.formState.errors.fullName}
                  {...profileForm.register("fullName")}
                />
                <FieldError
                  errors={
                    profileForm.formState.errors.fullName
                      ? [profileForm.formState.errors.fullName]
                      : []
                  }
                />
              </Field>

              <Button
                type="submit"
                disabled={profileForm.formState.isSubmitting}
              >
                {profileForm.formState.isSubmitting ? "Saving…" : "Save profile"}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <KeyRound className="size-4 text-muted-foreground" />
            <CardTitle className="text-base">Password</CardTitle>
          </div>
          <CardDescription>
            Use at least 8 characters. You will stay signed in on this device.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={passwordForm.handleSubmit(onChangePassword)}
            className="space-y-4"
            noValidate
          >
            <FieldGroup>
              <Field
                data-invalid={!!passwordForm.formState.errors.currentPassword}
              >
                <FieldLabel htmlFor="settings-current-password">
                  Current password
                </FieldLabel>
                <Input
                  id="settings-current-password"
                  type="password"
                  autoComplete="current-password"
                  aria-invalid={
                    !!passwordForm.formState.errors.currentPassword
                  }
                  {...passwordForm.register("currentPassword")}
                />
                <FieldError
                  errors={
                    passwordForm.formState.errors.currentPassword
                      ? [passwordForm.formState.errors.currentPassword]
                      : []
                  }
                />
              </Field>

              <Field data-invalid={!!passwordForm.formState.errors.newPassword}>
                <FieldLabel htmlFor="settings-new-password">
                  New password
                </FieldLabel>
                <Input
                  id="settings-new-password"
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={!!passwordForm.formState.errors.newPassword}
                  {...passwordForm.register("newPassword")}
                />
                <FieldError
                  errors={
                    passwordForm.formState.errors.newPassword
                      ? [passwordForm.formState.errors.newPassword]
                      : []
                  }
                />
              </Field>

              <Field
                data-invalid={!!passwordForm.formState.errors.confirmPassword}
              >
                <FieldLabel htmlFor="settings-confirm-password">
                  Confirm new password
                </FieldLabel>
                <Input
                  id="settings-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={
                    !!passwordForm.formState.errors.confirmPassword
                  }
                  {...passwordForm.register("confirmPassword")}
                />
                <FieldError
                  errors={
                    passwordForm.formState.errors.confirmPassword
                      ? [passwordForm.formState.errors.confirmPassword]
                      : []
                  }
                />
              </Field>

              <Button
                type="submit"
                disabled={passwordForm.formState.isSubmitting}
              >
                {passwordForm.formState.isSubmitting
                  ? "Changing…"
                  : "Change password"}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
