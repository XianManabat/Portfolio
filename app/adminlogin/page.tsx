"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [number, setNumber] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");

  /*
  async function signUp() {
    const { error } = await supabase.auth.signUp({ email, password });
    setStatus(error ? error.message : "Signed up! Check your email to confirm.");
  }*/

  // step 1: send email + password to OUR server (not supabase)
  // the server checks the password, makes the code, emails it, and sets the loginId cookie
  // "/api/login" (no localhost) = app/api/login/route.ts on the same site, so it works on Vercel
  async function logIn() {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }), // turns the object into JSON text
      credentials: "include",                    // lets the browser SAVE the loginId cookie from the server
    });

    const data = await res.json();               // the server's reply: { ok: true } or { ok: false, error: "..." }
    if (!data.ok) return setStatus(data.error);  // wrong password: show the error and stop

    router.replace("/adminverify");              // password ok: go to the verify page to type the code
  }

  return (
    // should be very secure, registered device are only allowed to enter, and one number to receive verification
    <main className="min-h-screen bg-black bg-[radial-gradient(circle_at_60%_45%,#5B6BD0_0%,transparent_40%),radial-gradient(circle_at_25%_60%,#1E3A8A_0%,transparent_45%)] text-white flex items-center justify-center px-6">
      {/* login card */}
      <div className="w-full max-w-sm rounded-3xl border-2 border-[#1E90FF] bg-white/15 p-8 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-xl backdrop-saturate-150">
        <h1 className="text-center text-2xl font-bold">Admin login</h1>
        <p className="mt-1 mb-6 text-center text-sm text-white/80">
          Authorized access only.
        </p>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl bg-white/30 px-4 py-2 text-center text-lg placeholder:text-white shadow-[inset_0_3px_4px_rgba(0,0,0,0.25)] outline-none focus:ring-2 focus:ring-[#1E90FF]"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-5 w-full rounded-xl bg-white/30 px-4 py-2 text-center text-lg placeholder:text-white shadow-[inset_0_3px_4px_rgba(0,0,0,0.25)] outline-none focus:ring-2 focus:ring-[#1E90FF]"
        />

        {/* main action */}
        <button
          onClick={logIn}
          className="mt-16 block w-32 cursor-pointer rounded-full bg-white/70 py-1 text-black hover:bg-white/90 transition"
        >
          Log in
        </button>

        {/* shows success or error text; hidden when empty */}
        {status && (
          <p className="mt-4 text-center text-sm text-white">{status}</p>
        )}
      </div>
    </main>
  );
}