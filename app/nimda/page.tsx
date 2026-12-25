"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function Admin() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [heroStatus, setHeroStatus] = useState("");
  const [modelStatus, setModelStatus] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null); // the hidden file picker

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

  // fill the two boxes with the hero text that is saved now
  useEffect(() => {
    fetch("/api/hero")
      .then((res) => res.json())
      .then((data) => {
        setTitle(data.title);
        setSubtitle(data.subtitle);
      });
  }, []);

  // saves only what it is given: { title } or { subtitle }
  async function uploadHero(changes: { title?: string; subtitle?: string }) {
    setHeroStatus("Saving...");
    const res = await fetch("/api/hero", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(changes),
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
      setModelStatus(`${file.name} is now on the landing page.`);
    } catch (error) {
      setModelStatus(`Upload failed: ${error instanceof Error ? error.message : "try again"}`);
    } finally {
      setUploading(false);
    }
  }

  async function logOut() {
    await fetch("/api/logout", { method: "POST" }); // server deletes the session
    router.replace("/adminlogin");
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center gap-4 px-6 pt-20 pb-6">
      

 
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
                <p className="text-2xl font-bold">67</p>
              </div>
            </div>

            <div className="min-h-40 flex-1 rounded-2xl bg-white/10 p-4">Trends</div>
          </div>

          {/* middle column */}
          <div className="rounded-2xl bg-white/10 p-4">app lists</div>

          {/* right column */}
          <div className="min-h-60 rounded-2xl bg-white/10 p-4">messaging box</div>
        </div>

      {/* this will be the editing dashboard */}
      <div className="flex w-full max-w-6xl flex-col gap-3 rounded-2xl border border-white/10 p-3">

        {/* 3d box: drop a .glb anywhere on it, or use the button in its bottom left corner */}
        <div
          onDragOver={(e) => e.preventDefault()} // needed, or the browser refuses the drop
          onDrop={(e) => {
            e.preventDefault(); // stops the browser from opening the file
            uploadModel(e.dataTransfer.files[0]);
          }}
          className="relative flex h-64 items-center justify-center rounded-2xl bg-white/70 text-sm text-black"
        >
          <p role="status">{modelStatus || "3d - Hero section: drop a .glb file here"}</p>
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
          <button
            onClick={() => fileInput.current?.click()}
            disabled={uploading}
            className="absolute bottom-3 left-3 cursor-pointer rounded-xl border border-white/60 bg-black/20 px-8 py-1 hover:bg-black/30 transition disabled:opacity-50"
          >
            upload
          </button>
        </div>

        {/* title and subtitle, side by side on wide screens */}
        <div className="grid gap-3 rounded-2xl bg-white/10 p-3 lg:grid-cols-[4fr_3fr]">
          <div className="flex flex-col items-center gap-3">
            <textarea
              aria-label="Hero title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="title - Hero section"
              className="h-48 w-full resize-none rounded-2xl bg-white/70 p-4 text-sm text-black placeholder:text-black/60 outline-none focus:ring-2 focus:ring-white"
            />
            <button onClick={() => uploadHero({ title })} className="cursor-pointer rounded-xl border border-white/40 bg-white/40 px-8 py-1 text-sm text-black hover:bg-white/60 transition">
              upload
            </button>
          </div>

          <div className="flex flex-col items-center gap-3">
            <textarea
              aria-label="Hero subtitle"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="subtitle - Hero section"
              className="h-48 w-full resize-none rounded-2xl bg-white/70 p-4 text-sm text-black placeholder:text-black/60 outline-none focus:ring-2 focus:ring-white"
            />
            <button onClick={() => uploadHero({ subtitle })} className="cursor-pointer rounded-xl border border-white/40 bg-white/40 px-8 py-1 text-sm text-black hover:bg-white/60 transition">
              upload
            </button>
          </div>
        </div>

        {/* shows if the save worked; hidden when empty */}
        {heroStatus && <p role="status" className="text-center text-sm">{heroStatus}</p>}
      </div>
    </main>
  );
}