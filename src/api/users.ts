import { supabase } from "../lib/supabase";

export type CreateUserInput = {
  email: string;
  password: string;
  full_name: string;
  role: "instructor" | "student";
  center_id: string;
};

export type CreatedUser = {
  id: string;
  email: string;
  full_name: string;
  role: "instructor" | "student";
  center_id: string;
};

// Calls the create-user Edge Function. The function verifies the caller is an
// admin, forces center_id to the admin's own center, and uses the service_role
// key server-side (never shipped to the browser).
export async function createUser(input: CreateUserInput): Promise<CreatedUser> {
  const { data, error } = await supabase.functions.invoke<CreatedUser>(
    "create-user",
    { body: input }
  );
  if (error) {
    // Edge Function non-2xx responses surface here; try to read the JSON error.
    let message = error.message;
    const context = (error as { context?: Response }).context;
    if (context && typeof context.json === "function") {
      try {
        const payload = await context.json();
        if (payload?.error) message = payload.error;
      } catch {
        // keep the default message
      }
    }
    throw new Error(message);
  }
  if (!data) throw new Error("No response from create-user");
  return data;
}
