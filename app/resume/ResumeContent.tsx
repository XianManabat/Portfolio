"use client";

import { useEffect, useState } from "react";
import FileView from "../projects/FileView";
import ProjectList, { type Project } from "../projects/ProjectList";
import CertificateGrid, { type Certificate } from "./CertificateGrid";

const downloadStyle =
  "mt-10 ml-[10%] w-fit rounded-xl border border-white/60 bg-white/30 px-8 py-2 text-sm shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_12px_rgba(0,0,0,0.18)] backdrop-blur-md dark:border-white/20 dark:bg-white/10 dark:shadow-none";

// resume, all projects, all certificates; shown by both /resume and the explore pop-up
export default function ResumeContent() {
  const [resumeUrl, setResumeUrl] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);

  // a part that fails to load stays empty; the others still show
  useEffect(() => {
    fetch("/api/resume")
      .then((res) => (res.ok ? res.json() : { url: "" }))
      .then((data) => setResumeUrl(data.url));
    fetch("/api/projects")
      .then((res) => (res.ok ? res.json() : []))
      .then(setProjects);
    fetch("/api/certificates")
      .then((res) => (res.ok ? res.json() : []))
      .then(setCertificates);
  }, []);

  return (
    <div className="flex w-full flex-col items-center gap-24 py-16 text-[#1D1D1F] dark:text-[#F5F5F7]">
      {/*resume*/}
      <section id="resume" className="flex w-full max-w-6xl flex-col px-6">
        <h2 className="sr-only">Resume</h2>
        {/* white sheet; 210/297 is the shape of A4 paper */}
        <div className="relative mx-auto flex aspect-[210/297] w-full max-w-2xl items-center justify-center overflow-hidden bg-white text-sm text-[#6E6E73] shadow-[0_4px_16px_rgba(0,0,0,0.25)]">
          {resumeUrl ? <FileView url={resumeUrl} title="Resume" /> : "No resume yet"}
        </div>
        {/* ?download= tells Supabase to save the file under this name instead of opening it */}
        {resumeUrl ? (
          <a href={`${resumeUrl}?download=resume.pdf`} className={`${downloadStyle} transition hover:bg-white/60 dark:hover:bg-white/20`}>Download</a>
        ) : (
          <button disabled className={`${downloadStyle} disabled:cursor-not-allowed disabled:opacity-60`}>Download</button>
        )}
      </section>

      {/*Projects*/}
      <section id="projects" className="flex w-full flex-col items-center">
        <h2 className="sr-only">Projects</h2>
        <ProjectList projects={projects} learnMore />
      </section>

      {/*certificate*/}
      <section id="certificate" className="flex w-full flex-col items-center">
        <h2 className="sr-only">Certificates</h2>
        <CertificateGrid certificates={certificates} />
      </section>
    </div>
  );
}
