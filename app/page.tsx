"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

export default function Home() {
  const [message, setMessage] = useState("");
  const [title, setTitle] = useState("Currently in beta, hire me for the full release.");
    const [subtitle, setSubtitle] = useState("By: Jeremiah Felix (xian) M. Manabat");

  useEffect(() => {
    fetch("/api/message")
      .then((res) => res.json())
      .then((data) => setMessage(data.text));
  }, []);

  return (
    // full-screen dark background, everything centered
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center gap-10 px-6">
      
    

      {/* card that shows the admin's message */}
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-center">
        <p className="mb-2 text-xs uppercase tracking-widest text-indigo-400">
          Latest message
        </p>
        
        <p className="text-lg">{message || "No message yet."}</p>q
      </div>
       
      {/*Projects*/}
      <section id="projects" className="px-6 py-24">
          <h2 className="text-3xl font-bold">Projects</h2>
      </section>

      {/*Footers*/}
      <section id="footer" className="px-6 py-24">
          <h2 className="text-3xl font-bold">footer</h2>
      </section>

 
    </main>
  );
}