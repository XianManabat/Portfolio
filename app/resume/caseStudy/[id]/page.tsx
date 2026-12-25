import Link from "next/link";
import { notFound } from "next/navigation";
import { sampleProjects } from "../../../projects/sampleProjects";

// one page for every project: /resume/caseStudy/2 shows the project with id 2
export default async function CaseStudy({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = sampleProjects.find((p) => String(p.id) === id);
  if (!project) notFound(); // no such project: show the 404 page

  return (
    <main className="min-h-screen bg-white px-6 pt-20 pb-24 text-[#1D1D1F]">
      <div className="mx-auto flex max-w-4xl flex-col items-start gap-8">
        <Link href="/resume#projects" className="text-sm hover:underline">back</Link>
        <h1 className="text-4xl font-semibold tracking-tight">{project.title}</h1>

        {/* sample picture or 3d (gradient = placeholder) */}
        <div className="aspect-[12/5] w-full rounded-3xl bg-[linear-gradient(135deg,#0a0a0a,#6b6f7b_50%,#0a0a0a)]" />

        {/* link: gray text until the project has one */}
        {project.link ? (
          <a
            href={project.link}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-[#F5F5F7] px-8 py-2 text-sm shadow-[0_4px_12px_rgba(0,0,0,0.18)] transition hover:bg-[#E8E8E8]"
          >
            Link
          </a>
        ) : (
          <p className="text-sm text-[#6E6E73]">No link yet</p>
        )}

        {/* description: whitespace-pre-line keeps the line breaks you type */}
        <p className="leading-relaxed whitespace-pre-line">{project.caseStudy}</p>
      </div>
    </main>
  );
}
