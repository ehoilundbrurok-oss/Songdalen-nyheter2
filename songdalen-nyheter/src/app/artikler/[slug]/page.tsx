import { notFound } from "next/navigation";
import Link from "next/link";
import ShareButton from "@/components/ShareButton";
import { createClient } from "@/lib/supabase/server";
export const dynamic = 'force-dynamic';
export default async function ArticlePage({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params; const db=await createClient();
 const {data:a}=await db.from("articles").select("*").eq("slug",slug).eq("status","published").single();
 if(!a) notFound();
 const {data:related}=await db.from("articles").select("slug,title,category").eq("status","published").eq("category",a.category).neq("slug",slug).limit(3);
 return <main className="wrap"><article className="article"><div className="sectiontag">{a.category}</div><h1>{a.title}</h1><p className="lead">{a.excerpt}</p><div className="byline">Av {a.author_name||"Redaksjonen"} · {new Date(a.published_at).toLocaleString("nb-NO")}</div>{a.image_url&&<><img src={a.image_url} alt={a.image_caption||a.title}/>{a.image_caption&&<small>{a.image_caption}</small>}</>}<div className="articlebody">{a.body}</div><div className="sectionhead"><h2>Del saken</h2></div><ShareButton/><p><Link href="/">← Til forsiden</Link></p>{related?.length? <aside><h2>Relaterte saker</h2>{related.map(r=><p key={r.slug}><Link href={"/artikler/"+r.slug}>{r.title}</Link></p>)}</aside>:null}</article></main>
}
