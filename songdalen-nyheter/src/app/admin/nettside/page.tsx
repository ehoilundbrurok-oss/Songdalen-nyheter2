import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import SiteSettingsForm from "@/components/SiteSettingsForm";

export const dynamic = "force-dynamic";

export default async function WebsiteSettingsPage() {
  await requireAdmin();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("settings")
    .eq("id", "main")
    .maybeSingle();

  if (error) {
    console.error("[SITE SETTINGS]", error);
  }

  return (
    <main className="wrap">
      <div className="sectionhead">
        <h1>Rediger nettsiden</h1>
      </div>

      <SiteSettingsForm initialSettings={data?.settings ?? {}} />
    </main>
  );
}
