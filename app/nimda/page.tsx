"use client";

import Link from "next/link";
import { useState } from "react";
import { useEffect } from "react";               
import { useRouter } from "next/navigation";

export default function Admin() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [heroStatus, setHeroStatus] = useState("");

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

        {/* 3d preview, upload button sits in its bottom left corner */}
        <div className="relative flex h-64 items-center justify-center rounded-2xl bg-white/70 text-sm text-black">
          3d - Hero section
          <button className="absolute bottom-3 left-3 cursor-pointer rounded-xl border border-white/60 bg-black/20 px-8 py-1 hover:bg-black/30 transition">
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