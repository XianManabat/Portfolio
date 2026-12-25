"use client";

import { useEffect, useState } from "react";
import FileView from "../projects/FileView";
import type { Certificate } from "../resume/CertificateGrid";
import FileButton from "./FileButton";
import ItemList, { boxStyle, buttonStyle, inputStyle, panelStyle } from "./ItemList";
import { sendJson, uploadFile } from "./save";

const CERTIFICATE_TYPES = ".png,.jpg,.jpeg,.webp,.pdf";

async function getAll(): Promise<{ certificates: Certificate[]; resumeUrl: string }> {
  const [certificates, resume] = await Promise.all([fetch("/api/certificates"), fetch("/api/resume")]);
  if (!certificates.ok || !resume.ok) throw new Error("Could not load the certificates and resume. Reload the page.");
  return { certificates: await certificates.json(), resumeUrl: (await resume.json()).url };
}

// row 3 of the editing dashboard: certificate list, selected certificate, resume
export default function CertificateEditor() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [resumeUrl, setResumeUrl] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [newTitle, setNewTitle] = useState<string | null>(null); // null = only viewing
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const certificate = certificates.find((item) => item.id === selectedId);

  useEffect(() => {
    getAll()
      .then((data) => {
        setCertificates(data.certificates);
        setResumeUrl(data.resumeUrl);
        setSelectedId(data.certificates[0]?.id ?? null);
      })
      .catch((error) => setStatus(error.message));
  }, []);

  // runs one change, reloads the row, and shows how it went
  async function run(working: string, done: string, change: () => Promise<void>) {
    setBusy(true);
    setStatus(working);
    try {
      await change();
      const data = await getAll();
      setCertificates(data.certificates);
      setResumeUrl(data.resumeUrl);
      setStatus(done);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function select(id: number) {
    if (busy) return;
    setNewTitle(null);
    setStatus("");
    setSelectedId(id);
  }

  // the file's name becomes the title; "edit" changes it
  function add(file: File) {
    run(`Uploading ${file.name}...`, "Certificate added. Use edit to change its title.", async () => {
      const title = file.name.replace(/\.[^.]+$/, ""); // "award.png" -> "award"
      const added = await sendJson("/api/certificates", "POST", { title, file: await uploadFile(file) });
      setNewTitle(null);
      setSelectedId(added.id);
    });
  }

  function saveTitle(e: React.FormEvent) {
    e.preventDefault(); // stops the browser from reloading the page
    if (!certificate) return;
    run("Saving...", "Saved.", async () => {
      await sendJson("/api/certificates", "PUT", { id: certificate.id, title: newTitle });
      setNewTitle(null);
    });
  }

  function replaceFile(file: File) {
    if (!certificate) return;
    run(`Uploading ${file.name}...`, "Certificate file replaced.", async () => {
      await sendJson("/api/certificates", "PUT", { id: certificate.id, file: await uploadFile(file) });
    });
  }

  function remove() {
    if (!certificate || !window.confirm(`Delete "${certificate.title}"? This can't be undone.`)) return;
    run("Deleting...", "Deleted.", async () => {
      await sendJson("/api/certificates", "DELETE", { id: certificate.id });
      setSelectedId(null);
    });
  }

  function replaceResume(file: File) {
    if (!file.name.toLowerCase().endsWith(".pdf")) return setStatus("The resume must be a PDF.");
    run(`Uploading ${file.name}...`, "Resume replaced.", async () => {
      await sendJson("/api/resume", "PUT", { file: await uploadFile(file) });
    });
  }

  return (
    <section aria-label="Certificates and resume" className={`${panelStyle} lg:grid-cols-[2fr_3fr_3fr]`}>
      <ItemList
        name="Certificates"
        items={certificates}
        selectedId={selectedId}
        onSelect={select}
        action={<FileButton label="upload" name="Upload certificate" accept={CERTIFICATE_TYPES} disabled={busy} onPick={add} />}
      />

      <form onSubmit={saveTitle} className={`${boxStyle} flex h-80 flex-col gap-3 p-3 lg:h-96`}>
        {newTitle === null ? (
          <h3 className="rounded-xl border border-white/60 bg-white/40 px-4 py-2 text-center shadow-sm">
            {certificate?.title ?? "Select a certificate, or upload one."}
          </h3>
        ) : (
          <input required aria-label="Certificate title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className={`${inputStyle} text-center`} />
        )}
        <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl">
          {certificate?.fileUrl ? <FileView url={certificate.fileUrl} title={certificate.title} fit="contain" /> : <p>certificate view</p>}
        </div>
        {/* the keys stop React from reusing "edit" as "save", which would submit the form on the same click */}
        {newTitle === null ? (
          <div key="view" className="flex gap-2">
            <button type="button" disabled={busy || !certificate} onClick={() => certificate && setNewTitle(certificate.title)} className={buttonStyle}>edit</button>
            <button type="button" disabled={busy || !certificate} onClick={remove} className={buttonStyle}>delete</button>
          </div>
        ) : (
          <div key="edit" className="flex flex-wrap gap-2">
            <button disabled={busy} className={buttonStyle}>save</button>
            <FileButton label="new file" name="Replace certificate file" accept={CERTIFICATE_TYPES} disabled={busy} onPick={replaceFile} />
            <button type="button" disabled={busy} onClick={() => setNewTitle(null)} className={buttonStyle}>cancel</button>
          </div>
        )}
      </form>

      <div className={`${boxStyle} flex h-80 items-center justify-center lg:h-96`}>
        {resumeUrl ? <FileView url={resumeUrl} title="Resume" /> : <p>resume view</p>}
        <FileButton label="edit" name="Replace resume" accept=".pdf" disabled={busy} onPick={replaceResume} className="absolute bottom-3 left-3" />
      </div>

      {/* shows if a change worked; hidden when empty */}
      {status && <p role="status" className="text-center text-sm lg:col-span-3">{status}</p>}
    </section>
  );
}
