import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useUpdateCenter } from "@/hooks/useCenters";
import type { Center } from "@/api/centers";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  phone: z.string().min(1, "Phone is required"),
});

type FormValues = z.infer<typeof schema>;

type EditCenterFormProps = {
  center: Center;
  onSuccess?: () => void;
};

export function EditCenterForm({ center, onSuccess }: EditCenterFormProps) {
  const updateCenter = useUpdateCenter();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: center.name, address: center.address, city: center.city, state: center.state, phone: center.phone ?? "" },
  });

  async function onSubmit(values: FormValues) {
    setFormError(null);
    try {
      await updateCenter.mutateAsync({ id: center.id, data: values });
      onSuccess?.();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Failed to update center");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FieldGroup>
        {formError && <FieldError errors={[{ message: formError }]} />}
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input id="name" aria-invalid={!!errors.name} {...register("name")} />
          <FieldError errors={errors.name ? [errors.name] : []} />
        </Field>
        <Field data-invalid={!!errors.address}>
          <FieldLabel htmlFor="address">Address</FieldLabel>
          <Input id="address" aria-invalid={!!errors.address} {...register("address")} />
          <FieldError errors={errors.address ? [errors.address] : []} />
        </Field>
        <Field data-invalid={!!errors.city}>
          <FieldLabel htmlFor="city">City</FieldLabel>
          <Input id="city" aria-invalid={!!errors.city} {...register("city")} />
          <FieldError errors={errors.city ? [errors.city] : []} />
        </Field>
        <Field data-invalid={!!errors.state}>
          <FieldLabel htmlFor="state">State</FieldLabel>
          <Input id="state" aria-invalid={!!errors.state} {...register("state")} />
          <FieldError errors={errors.state ? [errors.state] : []} />
        </Field>
        <Field data-invalid={!!errors.phone}>
          <FieldLabel htmlFor="phone">Phone</FieldLabel>
          <Input id="phone" aria-invalid={!!errors.phone} {...register("phone")} />
          <FieldError errors={errors.phone ? [errors.phone] : []} />
        </Field>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Updating..." : "Update Center"}
        </Button>
      </FieldGroup>
    </form>
  );
}
