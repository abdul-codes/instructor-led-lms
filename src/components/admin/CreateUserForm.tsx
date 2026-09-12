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
  SelectValue,
} from "@/components/ui/select";
import { useCreateUser } from "@/hooks/useUsers";
import { useCenters } from "@/hooks/useCenters";
import { toast } from "sonner";

const schema = z.object({
  full_name: z.string().min(1, "Full name is required"),
  email: z.email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["instructor", "student"]),
  center_id: z.string().min(1, "Center is required"),
});

type FormValues = z.infer<typeof schema>;

type CreateUserFormProps = {
  onSuccess?: () => void;
};

export function CreateUserForm({ onSuccess }: CreateUserFormProps) {
  const createUser = useCreateUser();
  const { data: centers = [] } = useCenters();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { role: "student" },
  });

  const roleValue = useWatch({ control, name: "role" });
  const centerValue = useWatch({ control, name: "center_id" });

  async function onSubmit(values: FormValues) {
    try {
      await createUser.mutateAsync(values);
      reset();
      toast.success("User created successfully");
      onSuccess?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create user");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FieldGroup>
        <Field data-invalid={!!errors.full_name}>
          <FieldLabel htmlFor="full_name">Full Name</FieldLabel>
          <Input id="full_name" placeholder="Enter full name" aria-invalid={!!errors.full_name} {...register("full_name")} />
          <FieldError errors={errors.full_name ? [errors.full_name] : []} />
        </Field>
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" type="email" placeholder="user@example.com" aria-invalid={!!errors.email} {...register("email")} />
          <FieldError errors={errors.email ? [errors.email] : []} />
        </Field>
        <Field data-invalid={!!errors.password}>
          <FieldLabel htmlFor="password">Temporary Password</FieldLabel>
          <Input id="password" type="text" placeholder="Set a temporary password" autoComplete="off" aria-invalid={!!errors.password} {...register("password")} />
          <FieldError errors={errors.password ? [errors.password] : []} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field data-invalid={!!errors.role}>
            <FieldLabel>Role</FieldLabel>
            <Select value={roleValue} onValueChange={(v) => v && setValue("role", v as "instructor" | "student")}>
              <SelectTrigger aria-invalid={!!errors.role}>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="student">Student</SelectItem>
                <SelectItem value="instructor">Instructor</SelectItem>
              </SelectContent>
            </Select>
            <FieldError errors={errors.role ? [errors.role] : []} />
          </Field>
          <Field data-invalid={!!errors.center_id}>
            <FieldLabel>Center</FieldLabel>
            <Select value={centerValue} onValueChange={(v) => v && setValue("center_id", v)}>
              <SelectTrigger aria-invalid={!!errors.center_id}>
                <SelectValue placeholder="Select center" />
              </SelectTrigger>
              <SelectContent>
                {centers.map((center) => (
                  <SelectItem key={center.id} value={center.id}>
                    {center.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError errors={errors.center_id ? [errors.center_id] : []} />
          </Field>
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Creating..." : "Create User"}
        </Button>
      </FieldGroup>
    </form>
  );
}
