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
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-6">
      {/* login card */}
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
        <h1 className="text-2xl font-bold">Admin login</h1>
        <p className="mt-1 mb-6 text-sm text-zinc-400">
          Authorized access only.
        </p>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2 outline-none focus:border-indigo-400"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-3 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2 outline-none focus:border-indigo-400"
        />

        {/* main action */}
        <button
          onClick={logIn}
          className="mt-5 w-full rounded-lg bg-indigo-500 py-2 font-medium hover:bg-indigo-400 transition"
        >
          Log in
        </button>

        {/* shows success or error text; hidden when empty */}
        {status && (
          <p className="mt-4 text-center text-sm text-zinc-400">{status}</p>
        )}
      </div>
    </main>
  );
}