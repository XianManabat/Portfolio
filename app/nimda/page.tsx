"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";



export default function Admin() {
  const [text, setText] = useState("");

   async function send() {
    await fetch("http://localhost:4000/api/message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    setText("");
  }

  return (
    <div>
      <h1> this will be the Admin page</h1>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button onClick={send}>Send</button>
      <Link href="/">Back</Link>
    </div>
  );
}