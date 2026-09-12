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
import { useCreateCenter } from "@/hooks/useCenters";
import { toast } from "sonner";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  phone: z.string().min(1, "Phone is required"),
});

type FormValues = z.infer<typeof schema>;

type CreateCenterFormProps = {
  onSuccess?: () => void;
};

export function CreateCenterForm({ onSuccess }: CreateCenterFormProps) {
  const createCenter = useCreateCenter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(values: FormValues) {
    try {
      await createCenter.mutateAsync(values);
      reset();
      toast.success("Center created successfully");
      onSuccess?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create center");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FieldGroup>
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input id="name" placeholder="Enter center name" aria-invalid={!!errors.name} {...register("name")} />
          <FieldError errors={errors.name ? [errors.name] : []} />
        </Field>
        <Field data-invalid={!!errors.address}>
          <FieldLabel htmlFor="address">Address</FieldLabel>
          <Input id="address" placeholder="Enter address" aria-invalid={!!errors.address} {...register("address")} />
          <FieldError errors={errors.address ? [errors.address] : []} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field data-invalid={!!errors.city}>
            <FieldLabel htmlFor="city">City</FieldLabel>
            <Input id="city" placeholder="City" aria-invalid={!!errors.city} {...register("city")} />
            <FieldError errors={errors.city ? [errors.city] : []} />
          </Field>
          <Field data-invalid={!!errors.state}>
            <FieldLabel htmlFor="state">State</FieldLabel>
            <Input id="state" placeholder="State" aria-invalid={!!errors.state} {...register("state")} />
            <FieldError errors={errors.state ? [errors.state] : []} />
          </Field>
        </div>
        <Field data-invalid={!!errors.phone}>
          <FieldLabel htmlFor="phone">Phone</FieldLabel>
          <Input id="phone" type="tel" placeholder="Enter phone number" aria-invalid={!!errors.phone} {...register("phone")} />
          <FieldError errors={errors.phone ? [errors.phone] : []} />
        </Field>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Creating..." : "Create Center"}
        </Button>
      </FieldGroup>
    </form>
  );
}
