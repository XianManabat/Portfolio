"use client";

import { useState, type ReactNode } from "react";
import { useConsent } from "@/consent/ConsentProvider";

// EDIT THESE: your real details
const NAME = "Xian Manabat";
const EMAIL = "your-email@gmail.com";
const PHONE = "+63 900 000 0000";
const FACEBOOK = "https://www.facebook.com/";
const INSTAGRAM = "https://www.instagram.com/";
const LINKEDIN = "https://www.linkedin.com/";

// opens Gmail in the browser with a new email already addressed to you
function gmailLink(subject = "", body = "") {
  const query = new URLSearchParams({ view: "cm", fs: "1", to: EMAIL, su: subject, body });
  return `https://mail.google.com/mail/?${query}`;
}

// href = where a click goes, copy = what the copy button copies, icon = the drawing
const contacts: { name: string; href: string; copy: string; icon: ReactNode }[] = [
  { name: "Email", href: gmailLink(), copy: EMAIL, icon: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="m3 7 9 6 9-6M3 18l6-6M21 18l-6-6" /></> },
  { name: "Facebook", href: FACEBOOK, copy: FACEBOOK, icon: <><rect x="3" y="3" width="18" height="18" rx="4" /><path d="M16 8h-1.5a2 2 0 0 0-2 2v11M9.5 13H15" /></> },
  { name: "Instagram", href: INSTAGRAM, copy: INSTAGRAM, icon: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17 7h.01" /></> },
  { name: "LinkedIn", href: LINKEDIN, copy: LINKEDIN, icon: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M7.5 10.5V17M7.5 7.5h.01M11.5 17v-6.5M11.5 13.5a2.5 2.5 0 0 1 5 0V17" /></> },
  { name: "Phone", href: `tel:${PHONE.replaceAll(" ", "")}`, copy: PHONE, icon: <path d="M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z" /> },
];

const emptyForm = { firstName: "", lastName: "", email: "", message: "", website: "" };
const fieldStyle = "w-full rounded-xl bg-[#F5FEFF] px-4 py-3 text-sm text-black outline-none placeholder:text-black/70 focus:ring-2 focus:ring-white";
const buttonStyle = "cursor-pointer px-5 py-2 text-sm text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50";

// last part of the landing page: scrolling name, contact links and message form
export default function ContactSection() {
  const { status: consent } = useConsent();
  const [form, setForm] = useState(emptyForm);
  const [formStatus, setFormStatus] = useState("");
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState("");
  const accepted = consent === "accepted"; // the terms promise that nothing is saved without it

  // one function for every box: the box's name says which part of the form changes
  function change(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function send(e: React.FormEvent) {
    e.preventDefault(); // stops the browser from reloading the page
    setSending(true);
    setFormStatus("Sending...");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) setForm(emptyForm);
      setFormStatus(res.ok ? "Message sent. Thank you!" : (data.error ?? "Could not send. Please try again."));
    } catch {
      setFormStatus("Could not send. Check your internet and try again.");
    } finally {
      setSending(false);
    }
  }

  async function copy(name: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(`${name} copied!`);
    } catch {
      setCopied(text); // the browser blocked copying: show it instead
    }
  }

  return (
    <section id="contact" className="w-full">
      {/* big name: rolls like the skills bar, its bottom sits on the dark part */}
      <div aria-hidden className="relative z-10 -mb-[3.6vw] flex w-full overflow-hidden text-[13.5vw] leading-none font-semibold tracking-tight whitespace-nowrap">
        {[0, 1].map((copy) => (
          <span
            key={copy}
            className="min-w-full shrink-0 animate-roll bg-[linear-gradient(to_bottom,#000_60%,#B0B0B0_90%)] dark:bg-[linear-gradient(to_bottom,#fff_60%,#808080_90%)] bg-clip-text pr-[0.5em] text-transparent motion-reduce:animate-none"
          >
            {NAME}
          </span>
        ))}
      </div>

      {/* gradients = placeholder for the background picture */}
      <div className="bg-[#0B0B0B] bg-[radial-gradient(ellipse_at_55%_75%,rgba(255,255,255,0.35),transparent_35%),radial-gradient(ellipse_at_0%_100%,rgba(255,255,255,0.28),transparent_45%)] px-6 pt-[7vw] pb-16 text-white">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-4xl font-semibold text-[#D0D0D0] uppercase">Contact me</h2>

            <div className="mt-16 w-fit lg:mt-28">
              <ul className="flex gap-4 border-b border-white/60 pb-3 sm:gap-8">
                {contacts.map((contact) => (
                  <li key={contact.name} className="flex flex-col items-center gap-2">
                    <a href={contact.href} target="_blank" rel="noopener noreferrer" aria-label={contact.name} className="p-1 transition hover:scale-110">
                      <svg viewBox="0 0 24 24" aria-hidden className="size-8 fill-none stroke-current stroke-[1.5] [stroke-linecap:round] [stroke-linejoin:round]">{contact.icon}</svg>
                    </a>
                    <button onClick={() => copy(contact.name, contact.copy)} aria-label={`Copy ${contact.name}`} className="cursor-pointer p-2 text-white/70 transition hover:text-white">
                      <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current stroke-2"><rect x="8" y="8" width="13" height="13" rx="2" /><path d="M16 8V3H3v13h5" /></svg>
                    </button>
                  </li>
                ))}
              </ul>
              <p role="status" className="mt-2 text-center text-xs">{copied || "click to copy"}</p>
            </div>
          </div>

          <form onSubmit={send} className="flex flex-col gap-3 rounded-2xl border border-white/20 bg-white/25 p-6 backdrop-blur-md">
            <input name="firstName" aria-label="First name" placeholder="First Name" autoComplete="given-name" required maxLength={50} value={form.firstName} onChange={change} className={fieldStyle} />
            <input name="lastName" aria-label="Last name" placeholder="Last Name" autoComplete="family-name" required maxLength={50} value={form.lastName} onChange={change} className={fieldStyle} />
            <input name="email" type="email" aria-label="Email" placeholder="Email" autoComplete="email" required maxLength={254} value={form.email} onChange={change} className={fieldStyle} />
            {/* bot trap: people never see it */}
            <input name="website" aria-hidden tabIndex={-1} autoComplete="off" value={form.website} onChange={change} className="hidden" />
            <textarea name="message" aria-label="Message" placeholder="message......" required maxLength={2000} rows={8} value={form.message} onChange={change} className={`${fieldStyle} mt-3 resize-none`} />

            <div className="flex w-fit divide-x divide-white/40 overflow-hidden rounded-xl border border-white/40 bg-black/40">
              <button disabled={!accepted || sending} className={buttonStyle}>send</button>
              <a href={gmailLink(`Message from ${form.firstName} ${form.lastName}`.trim(), form.message)} target="_blank" rel="noopener noreferrer" className={buttonStyle}>
                compose email
              </a>
            </div>
            <p role="status" className="min-h-5 text-sm">
              {formStatus || (!accepted && consent !== "loading" && "Accept the terms to use send, or use compose email.")}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
