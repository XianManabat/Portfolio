export type View = "admin" | "user";

// welcome text and the switch between the dashboard and the visitor's landing page
export default function TopBar({ view, onChange }: { view: View; onChange: (view: View) => void }) {
  const options: View[] = ["admin", "user"];

  return (
    <header className="flex w-full max-w-6xl items-center justify-between gap-4 rounded-full border border-white/20 bg-[#141414] px-6 py-3">
      <h1 className="text-lg font-bold">Welcome back, Xian</h1>
      <div role="group" aria-label="View" className="flex rounded-full border border-white/20 bg-white/25">
        {options.map((option) => (
          <button
            key={option}
            onClick={() => onChange(option)}
            aria-pressed={view === option}
            className={`cursor-pointer rounded-full px-4 py-1 text-sm transition ${view === option ? "bg-[#C8C8C8] text-black" : "text-white hover:bg-white/10"}`}
          >
            {option}
          </button>
        ))}
      </div>
    </header>
  );
}
