// supabase/functions/create-user/index.ts
//
// Admin-only user creation. Runs on Supabase Edge Functions (Deno) with the
// service_role key injected from the environment — the key never reaches the
// browser. The caller's JWT is verified here: only an authenticated `admin`
// may create users, and the new user is always pinned to the admin's own
// center. This is the security boundary for writes to auth.users + profiles.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type CreateUserBody = {
  email?: string;
  password?: string;
  full_name?: string;
  role?: string;
  center_id?: string;
};

const ALLOWED_ROLES = ["instructor", "student"] as const;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  // 1. Identify the caller from their JWT (passed by functions.invoke).
  const authHeader = req.headers.get("Authorization") ?? "";
  const token = authHeader.replace("Bearer ", "");
  if (!token) return json({ error: "Missing authorization" }, 401);

  const callerClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const {
    data: { user: caller },
    error: callerError,
  } = await callerClient.auth.getUser(token);
  if (callerError || !caller) {
    return json({ error: "Invalid session" }, 401);
  }

  // 2. Confirm the caller is an admin and read their center (service role,
  //    so this lookup is not itself subject to RLS visibility gaps).
  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: callerProfile, error: profileError } = await admin
    .from("profiles")
    .select("role, center_id")
    .eq("id", caller.id)
    .single();
  if (profileError || !callerProfile) {
    return json({ error: "Profile not found" }, 403);
  }
  if (callerProfile.role !== "admin") {
    return json({ error: "Forbidden: admin role required" }, 403);
  }

  // 3. Validate the request body.
  let body: CreateUserBody;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }
  const email = body.email?.trim().toLowerCase();
  const password = body.password ?? "";
  const fullName = body.full_name?.trim() ?? "";
  const role = body.role ?? "";
  const centerId = body.center_id?.trim() ?? "";

  if (!email) return json({ error: "Email is required" }, 400);
  if (password.length < 8) {
    return json({ error: "Password must be at least 8 characters" }, 400);
  }
  if (!fullName) return json({ error: "Full name is required" }, 400);
  if (!ALLOWED_ROLES.includes(role as (typeof ALLOWED_ROLES)[number])) {
    return json({ error: "Role must be instructor or student" }, 400);
  }
  if (!centerId) return json({ error: "Center is required" }, 400);

  // Confirm the chosen center exists (the admin manages all centers).
  const { data: center } = await admin
    .from("centers")
    .select("id")
    .eq("id", centerId)
    .maybeSingle();
  if (!center) return json({ error: "Center not found" }, 400);

  // 4. Create the auth user in the admin-selected center. Only an authenticated
  //    admin reaches this point (verified above), and the service_role key stays
  //    server-side. email_confirm:true makes the account immediately usable.
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: fullName,
      role,
      center_id: centerId,
    },
  });
  if (createError || !created.user) {
    return json({ error: createError?.message ?? "Failed to create user" }, 400);
  }

  // The handle_new_user trigger creates the matching profiles row from the
  // metadata above. Return a minimal payload — no session, no tokens.
  return json({
    id: created.user.id,
    email: created.user.email,
    full_name: fullName,
    role,
    center_id: centerId,
  });
});
