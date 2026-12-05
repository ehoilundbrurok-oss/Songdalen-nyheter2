import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function requireAdmin() {
  console.log("[AUTH] Starter admin-kontroll");

  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    console.error("[AUTH] getUser:", error);
    throw new Error("Supabase-feil: " + error.message);
  }

  if (!user) {
    console.error("[AUTH] Ingen innlogget bruker funnet");
    throw new Error("Ingen innlogget bruker funnet på serveren.");
  }

  console.log("[AUTH] Innlogget bruker:", user.id);

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role,display_name")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("[AUTH] Profilspørring:", profileError);
    throw new Error("Profilfeil: " + profileError.message);
  }

  if (!profile || !["admin", "editor"].includes(profile.role)) {
    console.error("[AUTH] Profil/rolle:", {
      profileFound: !!profile,
      role: profile?.role,
    });
    throw new Error("Fant ikke admin-rollen for innlogget bruker.");
  }

  console.log("[AUTH] Admin-kontroll godkjent");

  return { supabase, user, profile };
}



Etterpå:
