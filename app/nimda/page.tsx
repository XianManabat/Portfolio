"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Hero3D from "../api/hero/3d";
import { buttonStyle } from "./ItemList";
import ProjectEditor from "./ProjectEditor";
import CertificateEditor from "./CertificateEditor";
import MessageBox, { type Message } from "./MessageBox";
import TopBar, { type View } from "./TopBar";

export default function Admin() {
  const router = useRouter();
  const [view, setView] = useState<View>("admin");
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [modelUrl, setModelUrl] = useState("");
  const [heroLoaded, setHeroLoaded] = useState(false); // keeps upload locked so empty boxes can't overwrite the saved text
  const [heroStatus, setHeroStatus] = useState("");
  const [modelStatus, setModelStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null); // the hidden file picker
  const [inbox, setInbox] = useState<{ total: number; messages: Message[] } | null>(null); // null = not loaded yet
  const [inboxError, setInboxError] = useState("");

  // load the contact form messages
  useEffect(() => {
    fetch("/api/contact")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setInbox)
      .catch(() => setInboxError("Could not load the messages. Reload the page."));
  }, []);

  // ask the server if the session cookie is valid; if not, back to login
  useEffect(() => {
    fetch("/api/session").then((res) => {
      if (!res.ok) router.replace("/adminlogin");
    });
  }, []);


  async function send() {
    const res = await fetch("/api/message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (res.status === 401) return router.replace("/adminlogin"); // session expired
    setText("");
  }

  // fill the preview and the two boxes with the hero that is saved now
  useEffect(() => {
    fetch("/api/hero")
      .then((res) => res.json())
      .then((data) => {
        setTitle(data.title);
        setSubtitle(data.subtitle);
        setModelUrl(data.modelUrl);
        setHeroLoaded(true);
      })
      .catch(() => setHeroStatus("Could not load the hero text. Reload the page."));
  }, []);

  // saves the title and subtitle together
  async function uploadHero() {
    setHeroStatus("Saving...");
    const res = await fetch("/api/hero", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, subtitle }),
    });
    if (res.status === 401) return router.replace("/adminlogin"); // session expired
    setHeroStatus(res.ok ? "Saved. The landing page is updated." : "Could not save. Try again.");
  }

  // runs for both a picked file and a dropped file
  async function uploadModel(file: File | undefined) {
    if (!file || uploading) return;
    if (!file.name.toLowerCase().endsWith(".glb")) return setModelStatus("Only .glb files work here.");

    setUploading(true);
    setModelStatus(`Uploading ${file.name}...`);
    try {
      // 1. ask our server for a one-time upload link
      const res = await fetch("/api/hero/model", { method: "POST" });
      if (res.status === 401) return router.replace("/adminlogin"); // session expired
      if (!res.ok) throw new Error("no upload link");
      const { path, token } = await res.json();

      // 2. send the file straight to supabase storage
      const { error } = await supabase.storage
        .from("hero-3d")
        .uploadToSignedUrl(path, token, file, { contentType: "model/gltf-binary" });
      if (error) throw error;

      // 3. tell our server to use this file from now on
      const save = await fetch("/api/hero/model", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path }),
      });
      if (!save.ok) throw new Error("could not save the file name");
      setModelUrl(supabase.storage.from("hero-3d").getPublicUrl(path).data.publicUrl); // show the new model in the preview
      setModelStatus(`${file.name} is now on the landing page.`);
    } catch (error) {
      setModelStatus(`Upload failed: ${error instanceof Error ? error.message : "try again"}`);
    } finally {
      setUploading(false);
    }
  }

  async function removeModel() {
    if (!window.confirm("Remove the 3D background from the landing page?")) return;
    setUploading(true); // locks both buttons while it works
    setModelStatus("Removing...");
    try {
      const res = await fetch("/api/hero/model", { method: "DELETE" });
      if (res.status === 401) return router.replace("/adminlogin"); // session expired
      if (!res.ok) throw new Error();
      setModelUrl("");
      setModelStatus("Removed. Drop a .glb file here to add a new one.");
    } catch {
      setModelStatus("Could not remove it. Try again.");
    } finally {
      setUploading(false);
    }
  }

  async function logOut() {
    await fetch("/api/logout", { method: "POST" }); // server deletes the session
    router.replace("/adminlogin");
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center gap-4 px-6 py-6">
      <TopBar view={view} onChange={setView} />

      {/* user view: the real landing page inside a frame, loaded fresh each time */}
      {view === "user" && (
        <iframe src="/" title="Landing page as visitors see it" className="h-[calc(100vh-7.5rem)] w-full rounded-2xl border border-white/20 bg-white" />
      )}

      {/* admin view: only hidden in user view, so text you haven't saved stays */}
      <div className={view === "admin" ? "contents" : "hidden"}>
      {/* this will be the main dashboard */}
        <div className="grid w-full max-w-6xl gap-3 rounded-2xl border border-white/10 p-3 lg:h-96 lg:grid-cols-[7fr_2fr_10fr]">

          {/* left column */}
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-xs">Total of visitors:</p>
                <p className="text-2xl font-bold">67</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-xs">Messages:</p>
                <p className="text-2xl font-bold">{inbox ? inbox.total : "-"}</p>
              </div>
            </div>

            <div className="min-h-40 flex-1 rounded-2xl bg-white/10 p-4">Trends</div>
          </div>

          {/* middle column */}
          <div className="rounded-2xl bg-white/10 p-4">app lists</div>

          {/* right column */}
          <MessageBox messages={inbox && inbox.messages} error={inboxError} />
        </div>

      {/* this will be the editing dashboard */}
      <div className="flex w-full max-w-6xl flex-col gap-3 rounded-2xl border border-white/10 p-3">

        {/* row 1: background preview and hero text */}
        <div className="grid gap-3 lg:grid-cols-2">
        {/* preview box: drop a .glb anywhere on it, or use the button in its bottom left corner */}
        <div
          onDragOver={(e) => e.preventDefault()} // needed, or the browser refuses the drop
          onDrop={(e) => {
            e.preventDefault(); // stops the browser from opening the file
            uploadModel(e.dataTransfer.files[0]);
          }}
          className="relative h-80 overflow-hidden rounded-2xl text-sm text-black"
        >
          {/* a new key starts the preview fresh after each upload */}
          <Hero3D key={modelUrl} url={modelUrl} position="absolute" />
          <p role="status" className="relative p-4">{modelStatus || "preview of background: drop a .glb file here"}</p>
          <input
            ref={fileInput}
            type="file"
            accept=".glb"
            hidden
            onChange={(e) => {
              uploadModel(e.target.files?.[0]);
              e.target.value = ""; // lets you pick the same file again
            }}
          />
          <div className="absolute bottom-3 left-3 flex gap-2">
            <button onClick={() => fileInput.current?.click()} disabled={uploading} className={buttonStyle}>upload</button>
            {modelUrl && <button onClick={removeModel} disabled={uploading} className={buttonStyle}>remove</button>}
          </div>
        </div>

        {/* title and subtitle, one button saves both */}
        <div className="flex h-80 flex-col items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-5">
          <textarea
            aria-label="Hero title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="title - Hero section"
            className="min-h-0 w-full flex-[2] resize-none rounded-2xl bg-white/70 p-4 text-sm text-black placeholder:text-black/60 outline-none focus:ring-2 focus:ring-white"
          />
          <textarea
            aria-label="Hero subtitle"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="subtitle - Hero section"
            className="min-h-0 w-full flex-1 resize-none rounded-2xl bg-white/70 p-4 text-sm text-black placeholder:text-black/60 outline-none focus:ring-2 focus:ring-white"
          />
          <button
            onClick={uploadHero}
            disabled={!heroLoaded}
            className="cursor-pointer rounded-xl border border-white/40 bg-white/40 px-8 py-1 text-sm text-black hover:bg-white/60 transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            upload
          </button>
          {/* shows if the save worked; hidden when empty */}
          {heroStatus && <p role="status" className="text-center text-sm">{heroStatus}</p>}
        </div>
        </div>

        {/* row 2 */}
        <ProjectEditor />

        {/* row 3 */}
        <CertificateEditor />
      </div>
      </div>
    </main>
  );
}