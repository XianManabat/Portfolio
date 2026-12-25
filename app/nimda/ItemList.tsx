"use client";

import { useState, type ReactNode } from "react";

// looks shared by the project and certificate rows
export const panelStyle = "grid gap-3 rounded-2xl border border-white/10 bg-white/10 p-3";
export const boxStyle = "relative overflow-hidden rounded-2xl bg-white/70 text-sm text-black";
export const inputStyle = "w-full rounded-xl border border-black/20 bg-white/70 px-3 py-2 text-sm text-black outline-none focus:ring-2 focus:ring-black/50";
export const buttonStyle =
  "cursor-pointer rounded-xl border border-black/20 bg-white/60 px-6 py-1 text-sm text-black shadow-sm transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50";

type Item = { id: number; title: string };

// search box + list; tells the parent which item was clicked through onSelect
export default function ItemList({ name, items, selectedId, onSelect, action }: {
  name: string;
  items: Item[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  action: ReactNode; // the button under the list
}) {
  const [search, setSearch] = useState("");
  const found = items.filter((item) => item.title.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div className="flex h-80 flex-col gap-3 lg:h-96">
      <input
        type="search"
        aria-label={`Search ${name}`}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="search"
        className="w-full rounded-xl border border-white/40 bg-white/20 px-4 py-2 text-sm text-white outline-none placeholder:text-white/70 focus:ring-2 focus:ring-white"
      />

      <div className={`${boxStyle} flex min-h-0 flex-1 flex-col items-start gap-2 p-3`}>
        <ul aria-label={name} className="min-h-0 w-full flex-1 overflow-y-auto">
          {found.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => onSelect(item.id)}
                aria-pressed={item.id === selectedId}
                className={`w-full cursor-pointer rounded-lg px-3 py-2 text-left transition hover:bg-black/10 ${item.id === selectedId ? "bg-black/15 font-semibold" : ""}`}
              >
                {item.title}
              </button>
            </li>
          ))}
          {found.length === 0 && <li className="px-3 py-2">{items.length === 0 ? "Nothing here yet." : "Nothing found."}</li>}
        </ul>
        {action}
      </div>
    </div>
  );
}
