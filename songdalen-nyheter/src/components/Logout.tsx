"use client"; import {createClient} from "@/lib/supabase/client"; import {useRouter} from "next/navigation";
export default function Logout(){const router=useRouter();return <button className="secondary" onClick={async()=>{await createClient().auth.signOut();router.push("/");router.refresh();}}>Logg ut</button>}
