"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function login() {
    const [email, setEmail] = useState("");
    const [number, setNumber] = useState("");
    const [password, setPassword] = useState("");
    const [status, setStatus] = useState("");  
    // const [verification, setVerification] = useState(""); for later use

    async function signUp() {
    const { error } = await supabase.auth.signUp({ email, password });
    setStatus(error ? error.message : "Signed up! Check your email to confirm.");
  }

    async function logIn() {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setStatus(error ? error.message : "Logged in!");
  }
return (
    // should be very secure, registered device are only allowed to enter, and one number to receive verification
    <div>
      <h1>Admin login</h1>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password" 
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button onClick={signUp}>Sign up</button>
      <button onClick={logIn}>Log in</button>
      <p>{status}</p>
    </div>
  );
}