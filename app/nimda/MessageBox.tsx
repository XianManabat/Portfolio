export type Message = { id: number; name: string; email: string; message: string; date: string };

// messages from the contact form, newest first. messages null = not loaded (yet)
export default function MessageBox({ messages, error }: { messages: Message[] | null; error: string }) {
  return (
    <section aria-label="Messages" className="flex h-80 min-h-0 flex-col gap-3 rounded-2xl bg-white/10 p-4 lg:h-auto">
      <h2>messaging box</h2>
      {messages?.length ? (
        <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
          {messages.map((item) => (
            <li key={item.id} className="rounded-xl bg-white/10 p-3 text-sm">
              <div className="flex flex-wrap justify-between gap-x-4">
                <p className="font-semibold break-all">{item.name}</p>
                <p className="text-xs text-zinc-300">{new Date(item.date).toLocaleString()}</p>
              </div>
              <p className="text-xs break-all text-zinc-300">{item.email}</p>
              <p className="mt-2 break-words whitespace-pre-line">{item.message}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-zinc-300">{error || (messages ? "No messages yet." : "Loading...")}</p>
      )}
    </section>
  );
}
