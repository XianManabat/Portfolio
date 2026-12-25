"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { isAdminPath } from "@/consent/consent";

const links = [
  { name: "Home", href: "/" },
  { name: "Projects", href: "/#projects" },
  { name: "Resume", href: "/resume" },
  { name: "NeXtGen Bot", href: "/bot" },
  { name: "Contact me", href: "/#contact" },
];

// which link is black: decided by the page, or on the landing page by how far you scrolled
function findCurrent(pathname: string) {
  if (pathname.startsWith("/resume/caseStudy")) return "Projects";
  if (pathname === "/resume") return "Resume";
  if (pathname === "/bot") return "NeXtGen Bot";

  // a section counts once its top passes the middle of the screen
  const reached = (id: string) => {
    const section = document.getElementById(id);
    return section !== null && section.getBoundingClientRect().top < window.innerHeight / 2;
  };
  if (reached("contact")) return "Contact me";
  if (reached("projects")) return "Projects";
  return "Home";
}

// top left button that opens the menu; hidden on the admin pages
export default function Navbar() {
  const pathname = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState("");
  const [night, setNight] = useState(false); // not saved: every visit starts in day

  // while you scroll, the highlighted link follows the section on screen
  useEffect(() => {
    const update = () => setCurrent(findCurrent(pathname));
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update); // stop listening when the page changes
  }, [pathname]);

  function openMenu() {
    setCurrent(findCurrent(pathname));
    menu.current?.showModal();
  }

  // every "dark:" color on the site turns on when <html> has the class "dark"
  function changeMode(toNight: boolean) {
    document.documentElement.classList.toggle("dark", toNight);
    setNight(toNight);
  }

  if (isAdminPath(pathname)) return null;

  const modeStyle = (active: boolean) =>
    `cursor-pointer rounded-lg px-4 py-1.5 text-xs transition ${active ? "bg-[#606060] text-white" : "text-[#4A4A4A] hover:bg-black/5 dark:text-[#C8C8C8] dark:hover:bg-white/10"}`;

  return (
    <nav aria-label="Main">
      <button
        onClick={openMenu}
        aria-label="Open menu"
        className="fixed top-4 left-4 z-30 flex size-12 cursor-pointer flex-col items-center justify-center gap-2.5 rounded-xl border border-white/60 bg-[#EDEDED]/80 text-black shadow-[0_8px_16px_rgba(0,0,0,0.25)] backdrop-blur-md transition hover:bg-white dark:border-white/20 dark:bg-[#2A2A2C]/80 dark:text-white dark:hover:bg-[#3A3A3C]"
      >
        <span className="h-0.5 w-7 bg-current" />
        <span className="h-0.5 w-7 bg-current" />
      </button>

      <dialog
        ref={menu}
        aria-label="Menu"
        onClick={(e) => {
          if (e.target === e.currentTarget) menu.current?.close(); // clicked outside the menu
        }}
        className="fixed top-4 left-4 m-0 max-w-[calc(100vw-2rem)] rounded-xl border border-black/40 bg-[#EFEFEF]/90 shadow-[0_16px_40px_rgba(0,0,0,0.25)] backdrop-blur-xl backdrop:bg-transparent dark:border-white/20 dark:bg-[#1C1C1E]/90"
      >
        <div className="flex min-h-96 w-72 max-w-full flex-col items-start gap-5 p-7">
          <div role="group" aria-label="Color mode" className="flex rounded-xl border border-white/60 bg-black/5 p-1 shadow-[inset_0_1px_3px_rgba(0,0,0,0.15)] dark:border-white/10 dark:bg-white/5">
            <button aria-pressed={night} onClick={() => changeMode(true)} className={modeStyle(night)}>Night</button>
            <button aria-pressed={!night} onClick={() => changeMode(false)} className={modeStyle(!night)}>Day</button>
          </div>

          <ul className="flex flex-col gap-3">
            {links.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  onClick={() => menu.current?.close()}
                  aria-current={link.name === current ? "true" : undefined}
                  className={`text-2xl uppercase transition hover:text-black dark:hover:text-white ${link.name === current ? "text-black dark:text-white" : "text-[#707070] dark:text-[#9A9A9A]"}`}
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </nav>
  );
}
