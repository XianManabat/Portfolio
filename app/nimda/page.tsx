"use client";

import Link from "next/link";
import { useState } from "react";
import { useEffect } from "react";               
import { useRouter } from "next/navigation";

export default function Admin() {
  const router = useRouter();
  const [text, setText] = useState("");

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

  async function logOut() {
    await fetch("/api/logout", { method: "POST" }); // server deletes the session
    router.replace("/adminlogin");
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-6">
      {/* the admin card */}
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
        <h1 className="text-2xl font-bold">Admin panel</h1>
        <p className="mt-1 mb-6 text-sm text-zinc-400">
          Send a message to the landing page.
        </p>

        {/* input: value shows the state, onChange updates it */}
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type your message..."
          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2 outline-none focus:border-indigo-400"
        />

        {/* button runs send() */}
        <button
          onClick={send}
          className="mt-4 w-full rounded-lg bg-indigo-500 py-2 font-medium hover:bg-indigo-400 transition"
        >
          Send
        </button>

        
        <button
            onClick={logOut}
            className="mt-4 w-full rounded-lg border border-zinc-700 py-2 text-sm text-zinc-300 hover:border-indigo-400 hover:text-indigo-400 transition"
          >
            Log out
        </button>
      </div>
    </main>
  );
}