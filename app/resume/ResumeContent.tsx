"use client";

import ProjectList from "../projects/ProjectList";
import { sampleProjects } from "../projects/sampleProjects";
import CertificateGrid, { type Certificate } from "./CertificateGrid";

// sample data, replaced by Supabase in task 4
const sampleCertificates: Certificate[] = [
  { id: 1, title: "Certificate 1" },
  { id: 2, title: "Certificate 2" },
  { id: 3, title: "Certificate 3" },
  { id: 4, title: "Certificate 4" },
];

// resume, all projects, all certificates; shown by both /resume and the explore pop-up
export default function ResumeContent() {
  return (
    <div className="flex w-full flex-col items-center gap-24 py-16 text-[#1D1D1F]">
      {/*resume*/}
      <section id="resume" className="flex w-full max-w-6xl flex-col px-6">
        <h2 className="sr-only">Resume</h2>
        {/* white sheet = placeholder for the real resume; 210/297 is the shape of A4 paper */}
        <div className="mx-auto flex aspect-[210/297] w-full max-w-2xl items-center justify-center bg-white text-sm text-[#808080] shadow-[0_4px_16px_rgba(0,0,0,0.25)]">
          resume preview
        </div>
        {/* locked until a resume can be uploaded (task 4) */}
        <button
          disabled
          className="mt-10 ml-[10%] w-fit rounded-xl border border-white/60 bg-white/30 px-8 py-2 text-sm shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_12px_rgba(0,0,0,0.18)] backdrop-blur-md disabled:cursor-not-allowed disabled:opacity-60"
        >
          Download
        </button>
      </section>

      {/*Projects*/}
      <section id="projects" className="flex w-full flex-col items-center">
        <h2 className="sr-only">Projects</h2>
        <ProjectList projects={sampleProjects} learnMore />
      </section>

      {/*certificate*/}
      <section id="certificate" className="flex w-full flex-col items-center">
        <h2 className="sr-only">Certificates</h2>
        <CertificateGrid certificates={sampleCertificates} />
      </section>
    </div>
  );
}
