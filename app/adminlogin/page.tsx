"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [number, setNumber] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [step, setStep] = useState<"password" | "code">("password"); // which stage is showing
  const [code, setCode] = useState(""); // the emailed code


  /*
  async function signUp() {
    const { error } = await supabase.auth.signUp({ email, password });
    setStatus(error ? error.message : "Signed up! Check your email to confirm.");
  }*/

  // stage 1: check password, then email a code
  async function logIn() {
    // check the password
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    // wrong password: show the error and STOP (no code is sent)
    if (error) return setStatus(error.message);

    // drop the session so you are not logged in until the code is verified
    await supabase.auth.signOut();

    // email the code (shouldCreateUser: false = never create new accounts)
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false },
    });
    if (otpError) return setStatus(otpError.message);

    setStep("code"); // show the code box
    setStatus("Code sent to email.");
  }

  // stage 2: check the code, which creates the real session
  async function verify() {
    const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
    if (error) setStatus(error.message);
    else router.replace("/nimda");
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

        {/* code box: only shows after the code is emailed, now INSIDE the card */}
        {step === "code" && (
          <>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Code"
              className="mt-3 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-2 outline-none focus:border-indigo-400"
            />
            <button
              onClick={verify}
              className="mt-3 w-full rounded-lg bg-indigo-500 py-2 font-medium hover:bg-indigo-400 transition"
            >
              Verify
            </button>
          </>
        )}

        {/* shows success or error text; hidden when empty */}
        {status && (
          <p className="mt-4 text-center text-sm text-zinc-400">{status}</p>
        )}
      </div>
    </main>
  );
}