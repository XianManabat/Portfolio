"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Verify() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [status, setStatus] = useState("");
  const [ready, setReady] = useState(false); // hide the form until the server says a code is waiting

  // opened by typing the URL? the server has no pending code for this browser, so go back to login
  useEffect(() => {
    fetch("/api/otp/status")
      .then((res) => res.json())
      .then((data) => {
        if (!data.ok) router.replace("/adminlogin");
        else setReady(true);
      });
  }, [router]);

  // step 2: send the code; the server checks it and sets the session cookie
  async function verify() {
    const res = await fetch("/api/otp/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    const data = await res.json();
    if (data.ok) return router.replace("/nimda");

    setStatus(data.error);
    setCode("");
    if (data.restart) setReady(false); // code is dead: only show the "back to login" link
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-6">
      {/* verify card */}
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
        <h1 className="text-2xl font-bold">Enter code</h1>
        <p className="mt-1 mb-6 text-sm text-zinc-400">
          We sent a 6-digit code to your email. It expires in 5 minutes.
        </p>

        {ready && (
          <>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="6-digit code"
              inputMode="numeric"
              maxLength={6}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2 outline-none focus:border-indigo-400"
            />
            <button
              onClick={verify}
              className="mt-5 w-full rounded-lg bg-indigo-500 py-2 font-medium hover:bg-indigo-400 transition"
            >
              Verify
            </button>
          </>
        )}

        {/* shows success or error text; hidden when empty */}
        {status && (
          <p className="mt-4 text-center text-sm text-zinc-400">{status}</p>
        )}

        <Link href="/adminlogin" className="mt-4 block text-center text-sm text-zinc-400 hover:text-indigo-400 transition">
          Back to login
        </Link>
      </div>
    </main>
  );
}
