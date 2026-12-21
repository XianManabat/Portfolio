"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { isAdminPath } from "./consent";
import { useConsent } from "./ConsentProvider";
import styles from "./ConsentModal.module.css";

// picks the pop-up text and the full terms out of consent/terms.md
function parseTerms(markdown: string) {
  const text = markdown.replace(/\r\n/g, "\n");
  const field = (label: string) =>
    text.match(new RegExp(`\\*\\*${label}:\\*\\*\\s+(.+)`))?.[1] ?? "";
  const [acceptLabel, declineLabel] = field("Buttons").split(" · ");

  return {
    title: field("Title"),
    body: field("Body"),
    checkbox: field("Checkbox"),
    link: field("Link"),
    acceptLabel,
    declineLabel,
    fullTerms: text.slice(text.indexOf("## 3.")), // Sections 3 and 4
  };
}

// turns **bold** into <strong>; every odd piece was between the stars
function renderInline(text: string) {
  return text
    .split(/\*\*(.+?)\*\*/)
    .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

// supports only what terms.md uses: ## headings, - lists, paragraphs
function renderTerms(markdown: string) {
  return markdown
    .trim()
    .split(/\n{2,}/)
    .map((block, i) => {
      if (block.startsWith("## ")) {
        return (
          <h3 key={i} className={styles.termsHeading}>
            {block.slice(3)}
          </h3>
        );
      }
      const lines = block.split("\n");
      const items = lines.filter((line) => line.startsWith("- "));
      const intro = lines.filter((line) => !line.startsWith("- ")).join(" ");
      return (
        <div key={i}>
          {intro && <p>{renderInline(intro)}</p>}
          {items.length > 0 && (
            <ul className={styles.termsList}>
              {items.map((item, j) => (
                <li key={j}>{renderInline(item.slice(2))}</li>
              ))}
            </ul>
          )}
        </div>
      );
    });
}

export default function ConsentModal({ terms }: { terms: string }) {
  const { status } = useConsent();
  const pathname = usePathname();

  if (status !== "new" || isAdminPath(pathname)) return null;
  return <ConsentDialog terms={terms} />;
}

function ConsentDialog({ terms }: { terms: string }) {
  const { accept, decline } = useConsent();
  const [agreed, setAgreed] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const checkboxRef = useRef<HTMLInputElement>(null); // first focusable item
  const declineRef = useRef<HTMLButtonElement>(null); // last focusable item
  const text = parseTerms(terms);

  // showModal() dims the page and blocks everything behind the dialog
  function open() {
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  }
  useEffect(open, []);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") e.preventDefault();
    if (e.key !== "Tab") return;

    // keep Tab going in a circle inside the pop-up
    if (e.shiftKey && e.target === checkboxRef.current) {
      e.preventDefault();
      declineRef.current?.focus();
    } else if (!e.shiftKey && e.target === declineRef.current) {
      e.preventDefault();
      checkboxRef.current?.focus();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-modal="true"
      aria-labelledby="consent-title"
      aria-describedby="consent-body"
      onKeyDown={handleKeyDown}
      onCancel={(e) => e.preventDefault()}
      onClose={open} // some browsers force-close on a second Esc
    >
      <div className={styles.content}>
        <h2 id="consent-title" className={styles.title}>
          {text.title}
        </h2>
        <p id="consent-body" className={styles.body}>
          {text.body}
        </p>

        <label className={styles.checkboxRow}>
          <input
            ref={checkboxRef}
            type="checkbox"
            className={styles.checkbox}
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
          />
          <span>{text.checkbox}</span>
        </label>

        <button
          type="button"
          className={styles.termsLink}
          aria-expanded={showTerms}
          aria-controls="consent-terms"
          onClick={() => setShowTerms(!showTerms)}
        >
          {text.link}
        </button>

        <div
          id="consent-terms"
          className={styles.terms}
          hidden={!showTerms}
          role="region"
          aria-label="Full Terms and Privacy Notice"
          tabIndex={0} // lets keyboard users scroll it
        >
          {renderTerms(text.fullTerms)}
        </div>

        <div className={styles.buttons}>
          <button
            type="button"
            className={styles.acceptBtn}
            disabled={!agreed}
            onClick={accept}
          >
            {text.acceptLabel}
          </button>
          <button
            ref={declineRef}
            type="button"
            className={styles.declineBtn}
            onClick={decline}
          >
            {text.declineLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
