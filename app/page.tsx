"use client";

import { useState, useEffect } from "react";
import Hero3D from "./api/hero/3d";
import ExploreButton from "./resume/ExploreButton";
import SkillsBar from "./projects/SkillsBar";
import ProjectList from "./projects/ProjectList";
import { sampleProjects } from "./projects/sampleProjects";

export default function Home() {
  const [title, setTitle] = useState("Currently in beta, hire me for the full release.");
    const [subtitle, setSubtitle] = useState("By: Jeremiah Felix (xian) M. Manabat");

  const [modelUrl, setModelUrl] = useState("");

  useEffect(() => {
    fetch("/api/hero")
      .then((res) => res.json())
      .then((data) => {
        // nothing saved yet = keep the starting text above
        if (data.title) setTitle(data.title);
        if (data.subtitle) setSubtitle(data.subtitle);
        if (data.modelUrl) setModelUrl(data.modelUrl);
      });
  }, []);

  return (
    // no background here: it would cover the 3d, which brings its own white
    <main className="min-h-screen text-[#1D1D1F] flex flex-col items-center justify-center gap-10">
      <Hero3D url={modelUrl} />

      {/* hero: title and subtitle come from the admin's editing panel */}
      <section id="hero" className="flex min-h-screen w-full flex-col items-center justify-center">
        <div className="w-full border-y border-white/60 bg-white/20 px-6 py-8 text-center text-[#1D1D1F] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),inset_0_-1px_1px_rgba(255,255,255,0.5),0_8px_32px_rgba(0,0,0,0.12)] backdrop-blur-md backdrop-saturate-150">
          <h1 className="mx-auto max-w-2xl text-3xl sm:text-[42px] font-semibold leading-none tracking-tight uppercase">
            {title}
          </h1>
          <p className="mt-4 text-xs">{subtitle}</p>
        </div>
      </section>
       
      {/*Projects*/}
      <section id="projects" className="flex w-full flex-col items-center gap-16 pb-24">
          <h2 className="sr-only">Projects</h2>
          <SkillsBar />
          <ProjectList projects={sampleProjects.slice(0, 5)} />
          <ExploreButton />
      </section>

      {/*Footers*/}
      <section id="footer" className="px-6 py-24">
          <h2 className="text-3xl font-bold">footer</h2>
      </section>

 
    </main>
  );
}