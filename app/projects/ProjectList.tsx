"use client";

import Link from "next/link";
import { useState } from "react";
import FileView from "./FileView";

export type Project = {
  id: number;
  title: string;
  description: string; // short text on the project picture
  link: string; // "" = no link yet
  caseStudy: string; // long text on the case study page
  fileUrl: string; // picture or .glb, "" = none yet
};

// a list of titles; clicking one slides open its picture and closes the others
// learnMore: show the "Learn more" button (resume page only)
export default function ProjectList({ projects, learnMore = false }: { projects: Project[]; learnMore?: boolean }) {
  const [openId, setOpenId] = useState<number | null>(null); // null = all closed

  function toggle(id: number) {
    setOpenId(openId === id ? null : id);
  }

  return (
    <ul className="w-full max-w-6xl px-6">
      {projects.map((project) => {
        const open = project.id === openId;
        return (
          <li key={project.id}>
            <button
              onClick={() => toggle(project.id)}
              aria-expanded={open}
              className={`ml-[10%] flex w-[63%] cursor-pointer items-center justify-between py-4 text-left text-4xl font-semibold tracking-tight transition-colors hover:text-black dark:hover:text-white ${open ? "text-black dark:text-white" : "text-[#808080]"}`}
            >
              {project.title}
              {/* arrow: up when closed, turned down when open */}
              <svg
                viewBox="0 0 24 12"
                aria-hidden
                className={`w-7 shrink-0 fill-none stroke-[#5B7BB5] stroke-2 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
              >
                <path d="M2 11 12 2l10 9" />
              </svg>
            </button>

            {/* 0fr -> 1fr = slides from no height to full height */}
            <div
              inert={!open}
              className={`grid transition-[grid-template-rows] duration-500 motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="overflow-hidden">
                {/* the gradient shows when a project has no picture */}
                <div className="relative my-2 aspect-[12/5] overflow-hidden rounded-3xl bg-[linear-gradient(135deg,#0a0a0a,#6b6f7b_50%,#0a0a0a)]">
                  {/* a 3d model is drawn only while open: browsers allow just a few 3d views at once */}
                  {(open || !project.fileUrl.endsWith(".glb")) && <FileView url={project.fileUrl} title={project.title} />}
                  <p className="absolute bottom-5 left-5 w-[47%] rounded-xl border border-white/40 bg-white/40 p-6 text-sm leading-relaxed text-black shadow-[inset_0_1px_1px_rgba(255,255,255,0.6)] backdrop-blur-md">
                    {project.description}
                  </p>
                  {learnMore && (
                    <Link
                      href={`/resume/caseStudy/${project.id}`}
                      className="absolute right-5 bottom-5 rounded-xl border border-white/40 bg-white/40 px-6 py-3 text-sm text-black shadow-[inset_0_1px_1px_rgba(255,255,255,0.6)] backdrop-blur-md transition hover:bg-white/70"
                    >
                      Learn more
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
