import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/auth";
import { getFileUrl } from "@/lib/uploads";
import FileView from "../../../projects/FileView";

export const dynamic = "force-dynamic"; // read the project again on every visit, so edits show right away

// one page for every project: /resume/caseStudy/2 shows the project with id 2
// this page runs on the server, so it can read the table without going through /api/projects
export default async function CaseStudy({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d{1,15}$/.test(id)) notFound(); // not a number
  const { data: project, error } = await getDb().from("projects").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`load case study failed: ${error.message}`);
  if (!project) notFound(); // no such project: show the 404 page

  return (
    <main className="min-h-screen bg-white px-6 pt-20 pb-24 text-[#1D1D1F] dark:bg-[#0B0B0B] dark:text-[#F5F5F7]">
      <div className="mx-auto flex max-w-4xl flex-col items-start gap-8">
        <Link href="/resume#projects" className="text-sm hover:underline">back</Link>
        <h1 className="text-4xl font-semibold tracking-tight">{project.title}</h1>

        {/* picture or 3d; the gradient shows when there is none */}
        <div className="relative aspect-[12/5] w-full overflow-hidden rounded-3xl bg-[linear-gradient(135deg,#0a0a0a,#6b6f7b_50%,#0a0a0a)]">
          <FileView url={getFileUrl(project.file)} title={project.title} />
        </div>

        {/* link: gray text until the project has one */}
        {project.link ? (
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-[#F5F5F7] px-8 py-2 text-sm shadow-[0_4px_12px_rgba(0,0,0,0.18)] transition hover:bg-[#E8E8E8] dark:bg-white/10 dark:hover:bg-white/20"
          >
            Link
          </a>
        ) : (
          <p className="text-sm text-[#6E6E73] dark:text-[#A1A1A6]">No link yet</p>
        )}

        {/* description: whitespace-pre-line keeps the line breaks you type */}
        <p className="leading-relaxed whitespace-pre-line">{project.case_study}</p>
      </div>
    </main>
  );
}
