import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
export async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("role,display_name").eq("id", user.id).single();
  if (!profile || !["admin","editor"].includes(profile.role)) redirect("/");
  return { supabase, user, profile };
}
