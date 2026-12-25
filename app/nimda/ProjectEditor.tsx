"use client";

import { useEffect, useState } from "react";
import FileView from "../projects/FileView";
import type { Project } from "../projects/ProjectList";
import FileButton from "./FileButton";
import ItemList, { boxStyle, buttonStyle, inputStyle, panelStyle } from "./ItemList";
import { sendJson, uploadFile } from "./save";

// what the form is holding; id null = a new project
type Draft = { id: number | null; title: string; description: string; link: string; caseStudy: string };
const emptyDraft: Draft = { id: null, title: "", description: "", link: "", caseStudy: "" };

async function getProjects(): Promise<Project[]> {
  const res = await fetch("/api/projects");
  if (!res.ok) throw new Error("Could not load the projects. Reload the page.");
  return res.json();
}

// row 2 of the editing dashboard: project list, picture or 3d, text
export default function ProjectEditor() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null); // null = only viewing
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const project = projects.find((item) => item.id === selectedId);

  useEffect(() => {
    getProjects()
      .then((list) => {
        setProjects(list);
        setSelectedId(list[0]?.id ?? null);
      })
      .catch((error) => setStatus(error.message));
  }, []);

  // runs one change, reloads the list, and shows how it went
  async function run(working: string, done: string, change: () => Promise<void>) {
    setBusy(true);
    setStatus(working);
    try {
      await change();
      setProjects(await getProjects());
      setStatus(done);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  // asks first, so a click on the list can't throw away your typing
  function canLeave() {
    return !draft || window.confirm("Discard the text you have not saved?");
  }

  function select(id: number) {
    if (busy || !canLeave()) return;
    setDraft(null);
    setStatus("");
    setSelectedId(id);
  }

  function add() {
    if (!canLeave()) return;
    setStatus("");
    setDraft(emptyDraft);
  }

  function saveText(e: React.FormEvent) {
    e.preventDefault(); // stops the browser from reloading the page
    if (!draft) return;
    const { id, ...text } = draft;
    run("Saving...", id === null ? "Added. Now give it a picture." : "Saved.", async () => {
      if (id === null) {
        const added = await sendJson("/api/projects", "POST", text);
        setSelectedId(added.id);
      } else {
        await sendJson("/api/projects", "PUT", { id, ...text });
      }
      setDraft(null);
    });
  }

  function savePicture(file: File) {
    if (!project) return;
    run(`Uploading ${file.name}...`, "Picture saved.", async () => {
      await sendJson("/api/projects", "PUT", { id: project.id, file: await uploadFile(file) });
    });
  }

  function remove() {
    if (!project || !window.confirm(`Delete "${project.title}"? This can't be undone.`)) return;
    run("Deleting...", "Deleted.", async () => {
      await sendJson("/api/projects", "DELETE", { id: project.id });
      setSelectedId(null);
    });
  }

  return (
    <section aria-label="Projects" className={`${panelStyle} lg:grid-cols-[2fr_3fr_3fr]`}>
      <ItemList
        name="Projects"
        items={projects}
        selectedId={draft?.id === null ? null : selectedId}
        onSelect={select}
        action={<button onClick={add} disabled={busy} className={buttonStyle}>add</button>}
      />

      {/* one file per project: a picture or a .glb */}
      <div className={`${boxStyle} flex h-80 items-center justify-center lg:h-96`}>
        {draft?.id === null ? (
          <p>Save the text first, then add a picture.</p>
        ) : (
          <>
            {project?.fileUrl ? <FileView url={project.fileUrl} title={project.title} fit="contain" /> : <p>project picture / 3d viewing</p>}
            <FileButton
              label="edit"
              name="Change project picture"
              accept=".png,.jpg,.jpeg,.webp,.glb"
              disabled={busy || !project}
              onPick={savePicture}
              className="absolute bottom-3 left-3"
            />
          </>
        )}
      </div>

      {draft ? (
        <form onSubmit={saveText} className={`${boxStyle} flex h-80 flex-col gap-3 p-4 lg:h-96`}>
          {/* only the fields scroll, the buttons stay in place */}
          <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-1">
            <label>Title
              <input required value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className={inputStyle} />
            </label>
            <label>Description
              <textarea rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className={inputStyle} />
            </label>
            <label>Link
              <input type="url" placeholder="https://" value={draft.link} onChange={(e) => setDraft({ ...draft, link: e.target.value })} className={inputStyle} />
            </label>
            <label>Case study
              <textarea rows={8} value={draft.caseStudy} onChange={(e) => setDraft({ ...draft, caseStudy: e.target.value })} className={inputStyle} />
            </label>
          </div>
          <div className="flex gap-2">
            <button disabled={busy} className={buttonStyle}>save</button>
            <button type="button" disabled={busy} onClick={() => setDraft(null)} className={buttonStyle}>cancel</button>
          </div>
        </form>
      ) : (
        <div className={`${boxStyle} flex h-80 flex-col gap-3 p-4 lg:h-96`}>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {project ? (
              <>
                <h3 className="border-b border-dashed border-black/50 pb-3 font-semibold">{project.title}</h3>
                <p className="mt-3 text-xs text-black/70">Description</p>
                <p className="whitespace-pre-line">{project.description}</p>
                <p className="mt-3 text-xs text-black/70">Link</p>
                <p className="break-all">{project.link || "No link yet"}</p>
                <p className="mt-3 text-xs text-black/70">Case study</p>
                <p className="whitespace-pre-line">{project.caseStudy}</p>
              </>
            ) : (
              <p>Select a project, or add one.</p>
            )}
          </div>
          <div className="flex gap-2">
            <button disabled={busy || !project} onClick={() => project && setDraft(project)} className={buttonStyle}>edit</button>
            <button disabled={busy || !project} onClick={remove} className={buttonStyle}>delete</button>
          </div>
        </div>
      )}

      {/* shows if a change worked; hidden when empty */}
      {status && <p role="status" className="text-center text-sm lg:col-span-3">{status}</p>}
    </section>
  );
}
