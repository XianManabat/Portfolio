"use client";

import Image from "next/image";
import Hero3D from "../api/hero/3d";

// fills its parent box with an uploaded file: a .glb turns in 3d, a PDF opens in the page, the rest are pictures.
// the parent needs "relative" and "overflow-hidden"
export default function FileView({ url, title, fit = "cover" }: { url: string; title: string; fit?: "cover" | "contain" }) {
  if (!url) return null;
  if (url.endsWith(".glb")) return <Hero3D key={url} url={url} position="absolute" />;
  if (url.endsWith(".pdf")) {
    return <iframe src={`${url}#toolbar=0&navpanes=0&view=FitH`} title={title} loading="lazy" className="absolute inset-0 h-full w-full bg-white" />;
  }
  // unoptimized: load it straight from Supabase, so no extra Next.js setup is needed
  return <Image src={url} alt={title} fill unoptimized className={fit === "cover" ? "object-cover" : "object-contain"} />;
}
