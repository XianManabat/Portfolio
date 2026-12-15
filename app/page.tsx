"use client";

import Link from "next/link";
import { useState , useEffect} from "react";



export default function Home() {
  const [message, setMessage] = useState("");

   useEffect(() => {
    fetch("http://localhost:4000/api/message")
    .then ((res) => res.json())
    .then ((data) => setMessage(data.text));
   }, []);
  return (
    <div>
      <h1>this will be the landing page</h1>
      <p>{message}</p>
      <Link href="/secret">Secret page</Link>
      <Link href="/nimda">Admin page</Link>
      <Link href="/resume">Achievements page</Link>
    </div>
  );
  
}
