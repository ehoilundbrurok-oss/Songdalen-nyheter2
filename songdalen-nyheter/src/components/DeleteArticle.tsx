"use client";
import {createClient} from "@/lib/supabase/client";import {useRouter} from "next/navigation";
export default function DeleteArticle({id}:{id:string}){const router=useRouter();return <button className="danger" onClick={async()=>{if(!confirm("Slette artikkelen permanent?"))return;const {error}=await createClient().from("articles").delete().eq("id",id);if(error){alert("Sletting feilet: "+error.message);return;}router.refresh();}}>Slett</button>}
