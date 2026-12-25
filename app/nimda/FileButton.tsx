"use client";

import { useRef } from "react";
import { buttonStyle } from "./ItemList";

// a button that opens the file picker and hands over the chosen file
export default function FileButton({ label, name, accept, disabled, onPick, className = "" }: {
  label: string;
  name: string; // what a screen reader says, e.g. "Replace resume"
  accept: string;
  disabled: boolean;
  onPick: (file: File) => void;
  className?: string;
}) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <>
      <input
        ref={input}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPick(file);
          e.target.value = ""; 
        }}
      />
      <button type="button" aria-label={name} disabled={disabled} onClick={() => input.current?.click()} className={`${buttonStyle} ${className}`}>
        {label}
      </button>
    </>
  );
}
