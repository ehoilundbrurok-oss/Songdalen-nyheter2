
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function FrontpageAdmin() {
  const { supabase } = await requireAdmin();

  const { data: articles } = await supabase
    .from("articles")
    .select("id,title,status,is_featured,published_at")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  const { data: settings } = await supabase
    .from("frontpage_settings")
    .select("*")
    .eq("id", "main")
    .maybeSingle();

  return (
    <main className="wrap">
      <div className="sectionhead">
        <h1>Styr forsiden</h1>
        <Link href="/admin">← Tilbake til admin</Link>
      </div>

      <section className="panel">
        <h2>Velg hovedsak og siste nytt</h2>
        <p>
          Her skal du kunne styre hvilken artikkel som vises som hovedsak
          og hvilke artikler som vises i listen Siste nytt.
        </p>

        <p>
          Antall publiserte artikler: {articles?.length ?? 0}
        </p>

        <p>
          Lagrede forsideinnstillinger: {settings ? "Ja" : "Ingen ennå"}
        </p>

        <p>
          Neste steg er å legge til valg og lagring for artiklene.
        </p>
      </section>
    </main>
  );
}
