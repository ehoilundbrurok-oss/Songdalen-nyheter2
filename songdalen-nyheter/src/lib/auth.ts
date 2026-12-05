import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function requireAdmin() {
  const supabase = await createClient();

  const { data: { user }, error } = await supabase.auth.getUser();

  if (error) {
    throw new Error("Supabase-feil: " + error.message);
  }

  if (!user) {
    throw new Error("Ingen innlogget bruker funnet på serveren.");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role,display_name")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    throw new Error("Profilfeil: " + profileError.message);
  }

  if (!profile || !["admin", "editor"].includes(profile.role)) {
    throw new Error("Fant ikke admin-rollen for innlogget bruker.");
  }

  return { supabase, user, profile };
}
