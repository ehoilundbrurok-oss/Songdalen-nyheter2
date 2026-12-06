
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import FrontpageSettingsForm from "@/components/FrontpageSettingsForm";

export const dynamic = "force-dynamic";

export default async function FrontpageAdmin() {
  const { supabase } = await requireAdmin();

  const { data: articles, error: articlesError } = await supabase
    .from("articles")
    .select("id,title")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (articlesError) {
    throw new Error("Kunne ikke hente artiklene.");
  }

  const { data: settings, error: settingsError } = await supabase
    .from("frontpage_settings")
    .select("*")
    .eq("id", "main")
    .maybeSingle();

  if (settingsError) {
    throw new Error("Kunne ikke hente forsideinnstillingene.");
  }

  return (
    <main className="wrap">
      <div className="sectionhead">
        <h1>Styr forsiden</h1>
        <Link href="/admin">← Tilbake til admin</Link>
      </div>

      <FrontpageSettingsForm
        articles={articles ?? []}
        initialHeroId={settings?.hero_article_id ?? null}
        initialExcludedIds={settings?.excluded_latest_ids ?? []}
        initialPriorityIds={settings?.priority_latest_ids ?? []}
      />
    </main>
  );
}
