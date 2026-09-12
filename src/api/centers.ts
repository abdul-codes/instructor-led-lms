import { supabase } from "../lib/supabase";

export type Center = {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  created_at: string;
};

export async function getCenters(): Promise<Center[]> {
  const { data, error } = await supabase.from("centers").select("*").order("name");
  if (error) throw error;
  return data ?? [];
}

export async function getCenterById(id: string): Promise<Center> {
  const { data, error } = await supabase.from("centers").select("*").eq("id", id).single();
  if (error) throw error;
  return data;
}

export async function createCenter(center: Omit<Center, "id" | "created_at">): Promise<Center> {
  const { data, error } = await supabase.from("centers").insert(center).select().single();
  if (error) throw error;
  return data;
}

export async function updateCenter(id: string, center: Omit<Center, "id" | "created_at">): Promise<Center> {
  const { data, error } = await supabase.from("centers").update(center).eq("id", id).select().single();
  if (error) throw error;
  return data;
}
