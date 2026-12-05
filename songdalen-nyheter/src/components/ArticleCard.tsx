import Link from "next/link";
type Article={slug:string;title:string;excerpt:string|null;image_url:string|null;category:string;published_at:string|null};
export default function ArticleCard({article}:{article:Article}) { return <article className="story"><Link href={"/artikler/"+article.slug}>{article.image_url?<img src={article.image_url} alt=""/>:<div style={{height:190,background:"#e5e5e5"}}/>}<div className="sectiontag">{article.category}</div><h3>{article.title}</h3><p>{article.excerpt}</p></Link></article> }
