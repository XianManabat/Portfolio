"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

export default function Home() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("http://localhost:4000/api/message")
      .then((res) => res.json())
      .then((data) => setMessage(data.text));
  }, []);

  return (
    // full-screen dark background, everything centered
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center gap-10 px-6">
      <h1 className="text-4xl font-bold tracking-tight">Welcome</h1>

      {/* card that shows the admin's message */}
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-6 text-center">
        <p className="mb-2 text-xs uppercase tracking-widest text-indigo-400">
          Latest message
        </p>
        {/* shows a fallback text when the message is empty */}
        <p className="text-lg">{message || "No message yet."}</p>
      </div>

      {/* navigation links styled as pill buttons */}
      <nav className="flex flex-wrap justify-center gap-3">
        <Link href="/secret" className="rounded-full border border-zinc-700 px-5 py-2 text-sm hover:border-indigo-400 hover:text-indigo-400 transition">
          Secret page
        </Link>
        <Link href="/nimda" className="rounded-full border border-zinc-700 px-5 py-2 text-sm hover:border-indigo-400 hover:text-indigo-400 transition">
          Admin page
        </Link>
        <Link href="/resume" className="rounded-full border border-zinc-700 px-5 py-2 text-sm hover:border-indigo-400 hover:text-indigo-400 transition">
          Achievements page
        </Link>
      </nav>
    </main>
  );
}