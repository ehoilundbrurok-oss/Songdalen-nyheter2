"use client";
export default function ShareButton(){return <button className="secondary" onClick={async()=>{if(navigator.share){await navigator.share({title:document.title,url:location.href});}else{await navigator.clipboard.writeText(location.href);alert("Lenken er kopiert.");}}}>Del saken</button>}
