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
    <main className="min-h-screen bg-black bg-[radial-gradient(circle_at_60%_45%,#5B6BD0_0%,transparent_40%),radial-gradient(circle_at_25%_60%,#1E3A8A_0%,transparent_45%)] text-white flex items-center justify-center px-6">
      {/* verify card */}
      <div className="w-full max-w-sm rounded-3xl border-2 border-[#1E90FF] bg-white/15 p-8 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-xl backdrop-saturate-150">
        <h1 className="text-center text-2xl font-bold">Enter code</h1>
        <p className="mt-1 mb-6 text-center text-sm text-white/80">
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
              className="w-full rounded-xl bg-white/30 px-4 py-2 text-center text-lg placeholder:text-white shadow-[inset_0_3px_4px_rgba(0,0,0,0.25)] outline-none focus:ring-2 focus:ring-[#1E90FF]"
            />
            <button
              onClick={verify}
              className="mt-16 block w-32 cursor-pointer rounded-full bg-white/70 py-1 text-black hover:bg-white/90 transition"
            >
              Verify
            </button>
          </>
        )}

        {/* shows success or error text; hidden when empty */}
        {status && (
          <p className="mt-4 text-center text-sm text-white">{status}</p>
        )}

        <Link href="/adminlogin" className="mt-4 block text-center text-sm text-white/80 hover:text-white transition">
          Back to login
        </Link>
      </div>
    </main>
  );
}
