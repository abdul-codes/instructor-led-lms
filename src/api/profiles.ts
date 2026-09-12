import { supabase } from "../lib/supabase";

export type Profile = {
  id: string;
  full_name: string;
  email: string;
  role: "admin" | "instructor" | "student";
  center_id: string;
  status: string;
  created_at: string;
};

export async function getProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("full_name");
  if (error) throw error;
  return data ?? [];
}

export async function getProfilesByCenter(centerId: string): Promise<Profile[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("center_id", centerId)
    .order("full_name");
  if (error) throw error;
  return data ?? [];
}

export async function getInstructorsByCenter(centerId: string): Promise<Profile[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("center_id", centerId)
    .eq("role", "instructor")
    .order("full_name");
  if (error) throw error;
  return data ?? [];
}

export async function getStudentsByCenter(centerId: string): Promise<Profile[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("center_id", centerId)
    .eq("role", "student")
    .order("full_name");
  if (error) throw error;
  return data ?? [];
}

export async function getStudents(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "student")
    .order("full_name");
  if (error) throw error;
  return data ?? [];
}
