import Link from "next/link";

export default function Navbar() {
    return(
        <nav className="fixed top-0 left-0 z-30 w-full...">
            <Link href="/">Home</Link>
            <Link href="/resume">Resume</Link>
            <Link href="/bot">NeXtGen Bot</Link>
            <Link href="/bot">NeXtGen Bot</Link>
        </nav>
    )
}