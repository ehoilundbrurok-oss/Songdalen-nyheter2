import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import { createClient } from "@/lib/supabase/server";
export const dynamic = 'force-dynamic';
export default async function Home() {
 const db=await createClient();
 const {data:articles}=await db.from("articles").select("slug,title,excerpt,image_url,category,published_at,is_featured").eq("status","published").order("published_at",{ascending:false}).limit(12);
 const list=articles??[]; const hero=list.find(a=>a.is_featured)??list[0]; const rest=list.filter(a=>a.slug!==hero?.slug);
 return <main className="wrap">
 {hero?<section className="hero"><div><Link href={"/artikler/"+hero.slug}>{hero.image_url?<img className="heroimg" src={hero.image_url} alt=""/>:<div className="heroimg"/>}<div className="sectiontag">{hero.category} · HOVEDSAK</div><h1>{hero.title}</h1><p className="lead">{hero.excerpt}</p></Link><div className="byline">Publisert {hero.published_at?new Date(hero.published_at).toLocaleString("nb-NO"):""}</div></div><div className="sidegrid">{rest.slice(0,3).map(a=><article className="sideitem" key={a.slug}><Link href={"/artikler/"+a.slug}>{a.image_url?<img src={a.image_url} alt=""/>:<div style={{background:"#ddd",height:100}}/>}</Link><div><div className="sectiontag">{a.category}</div><Link href={"/artikler/"+a.slug}><h3>{a.title}</h3></Link></div></article>)}</div></section>:<div className="empty"><h1>Velkommen til Songdalen Nyheter</h1><p>Redaksjonen publiserer snart de første sakene.</p></div>}
 <div className="sectionhead"><h2>Siste nytt</h2><Link className="textlink" href="/sok">Søk i arkivet →</Link></div>
 {rest.length?<div className="cards">{rest.slice(0,9).map(a=><ArticleCard key={a.slug} article={a}/>)}</div>:<div className="empty">Ingen flere publiserte saker ennå.</div>}
 <section className="latest"><h2>Fra redaksjonen</h2><p>Har du et tips, en idé eller informasjon som bør undersøkes?</p><Link href="/tips">Send oss et tips →</Link></section>
 </main>
}
