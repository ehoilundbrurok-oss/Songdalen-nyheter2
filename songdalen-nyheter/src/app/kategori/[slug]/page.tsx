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
const normalizedSlug = decodeURIComponent(slug).toLowerCase();
const category = categories[normalizedSlug];
  if (!category) {
    notFound();
  }

  const supabase = await createClient();

  const { data: articles } = await supabase
    .from("articles")
    .select("*")
    .eq("status", "published")
    .eq("category", category)
    .order("published_at", { ascending: false });

  return (
    <main className="wrap">
      <div className="sectionhead">
        <h1>{category}</h1>
        <Link href="/">← Forsiden</Link>
      </div>

      {articles && articles.length > 0 ? (
        <div className="cards">
          {articles.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <h2>Ingen publiserte saker ennå</h2>
          <p>Det kommer snart nye saker fra {category}.</p>
        </div>
      )}
    </main>
  );
}
