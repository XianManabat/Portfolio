"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import ResumeContent from "./ResumeContent";

// laptop: opens the resume as a pop-up; phone: works as a normal link to /resume
export default function ExploreButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false); // the content is only drawn while the pop-up is open

  function explore(e: React.MouseEvent) {
    if (!window.matchMedia("(min-width: 1024px)").matches) return; // phone: let the link work
    e.preventDefault(); // laptop: stay on this page
    setOpen(true);
    dialog.current?.showModal();
  }

  return (
    <>
      <Link
        href="/resume"
        onClick={explore}
        className="rounded-xl border border-white/60 bg-white/30 px-8 py-2 text-sm shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_4px_12px_rgba(0,0,0,0.18)] backdrop-blur-md backdrop-saturate-150 transition hover:bg-white/60 dark:border-white/20 dark:bg-white/10 dark:shadow-none dark:hover:bg-white/20"
      >
        explore
      </Link>

      <dialog
        ref={dialog}
        aria-label="Resume, projects and certificates"
        onClose={() => setOpen(false)} // also runs when Esc is pressed
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close(); // clicked outside the page
        }}
        className="m-auto h-[92vh] max-h-none w-[92vw] max-w-6xl overflow-y-auto overscroll-contain rounded-3xl bg-[#E8E8E8] dark:bg-[#161618] backdrop:bg-black/40 backdrop:backdrop-blur-sm"
      >
        {open && (
          <>
            <button
              onClick={() => dialog.current?.close()}
              className="sticky top-4 z-10 float-right mr-4 cursor-pointer rounded-xl border border-white/60 bg-white/50 px-5 py-1 text-sm text-[#1D1D1F] shadow-[0_4px_12px_rgba(0,0,0,0.18)] backdrop-blur-md transition hover:bg-white/80 dark:border-white/20 dark:bg-black/50 dark:text-white dark:hover:bg-black/80"
            >
              close
            </button>
            <ResumeContent />
          </>
        )}
      </dialog>
    </>
  );
}
