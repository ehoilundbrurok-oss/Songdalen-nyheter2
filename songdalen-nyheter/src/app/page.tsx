
import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Home() {
  const db = await createClient();

const { data: articles, error: articlesError } = await db
  .from("articles")
  .select("slug,id,title,excerpt,image_url,category,published_at,is_featured")
  .eq("status", "published")
  .order("published_at", { ascending: false })
  .limit(50);

if (articlesError) {
  console.error("FEIL VED HENTING AV ARTIKLER:", articlesError.message);
}
  const { data: settings } = await db
    .from("frontpage_settings")
    .select("*")
    .eq("id", "main")
    .maybeSingle();

  const list = articles ?? [];
  console.log("ANTALL ARTIKLER:", list.length);

  const hero =
    list.find((a) => a.id === settings?.hero_article_id) ??
    list.find((a) => a.is_featured) ??
    list[0];

  const excludedIds = (settings?.excluded_latest_ids ?? []) as string[];
  const priorityIds = (settings?.priority_latest_ids ?? []) as string[];

const latest = list
  .filter(
    (article) =>
      article.id !== hero?.id &&
      !excludedIds.includes(article.id)
  )
  .sort((a, b) => {
    const aPriority = priorityIds.indexOf(a.id);
    const bPriority = priorityIds.indexOf(b.id);

    if (aPriority === -1 && bPriority === -1) return 0;
    if (aPriority === -1) return 1;
    if (bPriority === -1) return -1;

    return aPriority - bPriority;
  })
  .slice(0, 8);

  const latestIds = new Set(latest.map((a) => a.id));

  const rest = list.filter(
    (a) => a.id !== hero?.id && !latestIds.has(a.id)
  );

  return (
    <main className="wrap">
      {hero ? (
        <section className="hero">
          <div>
            <Link href={"/artikler/" + hero.slug}>
              {hero.image_url ? (
                <img className="heroimg" src={hero.image_url} alt="" />
              ) : (
                <div className="heroimg" />
              )}
              <div className="sectiontag">
                {hero.category} · HOVEDSAK
              </div>
              <h1>{hero.title}</h1>
              <p className="lead">{hero.excerpt}</p>
            </Link>

            <div className="byline">
              Publisert{" "}
              {hero.published_at
                ? new Date(hero.published_at).toLocaleString("nb-NO")
                : ""}
            </div>
          </div>

          <aside className="latest-sidebar">
            <h2>Siste nytt</h2>

            {latest.map((a) => (
              <article className="latest-news-item" key={a.id}>
                <div className="latest-time">
                  {a.published_at
                    ? new Date(a.published_at).toLocaleTimeString(
                        "nb-NO",
                        { hour: "2-digit", minute: "2-digit" }
                      )
                    : ""}
                </div>

                <Link href={"/artikler/" + a.slug}>
                  {a.title}
                </Link>
              </article>
            ))}

            {latest.length === 0 && <p>Ingen siste nytt ennå.</p>}
          </aside>
        </section>
      ) : (
        <div className="empty">
          <h1>Velkommen til Songdalen Nyheter</h1>
          <p>Redaksjonen publiserer snart de første sakene.</p>
        </div>
      )}

      <div className="sectionhead">
        <h2>Flere saker</h2>
        <Link className="textlink" href="/sok">
          Søk i arkivet →
        </Link>
      </div>

      {rest.length > 0 ? (
        <div className="cards">
          {rest.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      ) : (
        <div className="empty">
          Ingen flere publiserte saker ennå.
        </div>
      )}

      <section className="latest">
        <h2>Fra redaksjonen</h2>
        <p>
          Har du et tips, en idé eller informasjon som bør undersøkes?
        </p>
        <Link href="/tips">Send oss et tips →</Link>
      </section>
    </main>
  );
}
