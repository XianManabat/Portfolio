import Link from "next/link";

export default function Home() {
  return (
    <div>
      <h1>this will be the landing page</h1>
      <Link href="/secret">Secret page</Link>
      <Link href="/admin">Admin page</Link>
      <Link href="/resume">Achievements page</Link>
    </div>
  );
}