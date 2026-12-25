"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

export default function Home() {
  const [title, setTitle] = useState("Currently in beta, hire me for the full release.");
    const [subtitle, setSubtitle] = useState("By: Jeremiah Felix (xian) M. Manabat");

  useEffect(() => {
    fetch("/api/hero")
      .then((res) => res.json())
      .then((data) => {
        // nothing saved yet = keep the starting text above
        if (data.title) setTitle(data.title);
        if (data.subtitle) setSubtitle(data.subtitle);
      });
  }, []);

  return (
    // full-screen dark background, everything centered
    <main className="min-h-screen bg-white text-zinc-100 flex flex-col items-center justify-center gap-10">
      
    

      {/* hero: title and subtitle come from the admin's editing panel */}
      <section id="hero" className="flex min-h-screen w-full flex-col items-center justify-center">
        <div className="w-full bg-[#F5F5F7] px-6 py-8 text-center text-[#1D1D1F]">
          <h1 className="mx-auto max-w-2xl text-3xl sm:text-[42px] font-semibold leading-none tracking-tight uppercase">
            {title}
          </h1>
          <p className="mt-4 text-xs">{subtitle}</p>
        </div>
      </section>
       
      {/*Projects*/}
      <section id="projects" className="px-6 py-24">
          <h2 className="text-3xl font-bold">Projects</h2>
      </section>

      {/*Footers*/}
      <section id="footer" className="px-6 py-24">
          <h2 className="text-3xl font-bold">footer</h2>
      </section>

 
    </main>
  );
}