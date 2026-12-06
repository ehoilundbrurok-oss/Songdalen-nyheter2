import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleCard from "@/components/ArticleCard";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const categories: Record<string, string> = {
  songdalen: "Songdalen",
  norge: "Norge",
  sport: "Sport",
  økonomi: "Økonomi",
  okonomi: "Økonomi",
  kultur: "Kultur",
  politikk: "Politikk",
};

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = categories[decodeURIComponent(slug).toLowerCase()];

  if (!category) notFound();

  const db = await createClient();

  const { data, error } = await db
    .from("articles")
    .select(
      "slug,title,excerpt,image_url,category,published_at,is_featured"
    )
    .eq("status", "published")
    .eq("category", category)
    .order("published_at", { ascending: false });

  if (error) {
    console.error("[CATEGORY] Kunne ikke hente artikler:", error);
  }

  const articles = data ?? [];

  return (
    <main className="wrap">
      <div className="sectionhead">
        <h1>{category}</h1>
        <Link className="textlink" href="/">
          ← Forsiden
        </Link>
      </div>

      {articles.length > 0 ? (
        <div className="cards">
          {articles.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <h2>Ingen publiserte saker ennå</h2>
          <p>Det kommer forhåpentligvis nytt fra {category} snart.</p>
        </div>
      )}
    </main>
  );
}
