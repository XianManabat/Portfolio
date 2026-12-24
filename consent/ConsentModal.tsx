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
  // [REMOVED] `agreed` state: the checkbox is gone, clicking ACCEPT is the agreement
  const [showTerms, setShowTerms] = useState(false);
  // [ADDED] becomes true once the terms box is scrolled to the bottom; unlocks the buttons
  const [hasRead, setHasRead] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  // [CHANGED] new focus order is: link, (terms box if open), Accept, Decline
  const linkRef = useRef<HTMLButtonElement>(null); // first focusable item
  const termsRef = useRef<HTMLDivElement>(null);
  const declineRef = useRef<HTMLButtonElement>(null); // last item once unlocked
  const text = parseTerms(terms);

  // [ADDED] scrollTop = how far it's scrolled, clientHeight = visible height,
  // scrollHeight = full content height. The -8 gives a little slack for rounding.
  function handleTermsScroll(e: React.UIEvent<HTMLDivElement>) {
    const box = e.currentTarget;
    if (box.scrollTop + box.clientHeight >= box.scrollHeight - 8) {
      setHasRead(true);
    }
  }

  // showModal() dims the page and blocks everything behind the dialog
  function open() {
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
  }
  useEffect(open, []);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") e.preventDefault();
    if (e.key !== "Tab") return;

    // keep Tab going in a circle inside the pop-up
    // [CHANGED] first/last items updated for the new layout (purpose: Tab never leaves the pop-up)
    // disabled buttons can't take focus, so until read the last item is the box or the link
    const first = linkRef.current;
    const last = hasRead
      ? declineRef.current
      : showTerms
        ? termsRef.current
        : linkRef.current;
    if (e.shiftKey && e.target === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && e.target === last) {
      e.preventDefault();
      first?.focus();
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
        {/* [CHANGED] title is hidden on screen (your design has none) but kept
            for screen readers, which announce it when the pop-up opens */}
        <h2 id="consent-title" className={styles.title}>
          {text.title}
        </h2>
        <p id="consent-body" className={styles.body}>
          {text.body}
        </p>

        {/* [REMOVED] checkbox row: not in the design; ACCEPT itself is the consent */}

        {/* [MOVED] "view terms and conditions" link now comes right after the text */}
        <button
          ref={linkRef}
          type="button"
          className={styles.termsLink}
          aria-expanded={showTerms}
          aria-controls="consent-terms"
          onClick={() => setShowTerms(!showTerms)}
        >
          {text.link}
        </button>

        {/* full terms open below the link */}
        <div
          ref={termsRef}
          id="consent-terms"
          className={styles.terms}
          hidden={!showTerms}
          role="region"
          aria-label="Full Terms and Privacy Notice"
          tabIndex={0} // lets keyboard users scroll it
          onScroll={handleTermsScroll} // [ADDED] watches for the bottom
        >
          {renderTerms(text.fullTerms)}
        </div>

        {/* [MOVED] buttons sit at the bottom, under the terms box */}
        {/* [ADDED] disabled={!hasRead}: always visible, but dimmed and unclickable until read */}
        <div className={styles.buttons}>
          <button
            type="button"
            className={styles.acceptBtn}
            disabled={!hasRead}
            onClick={accept}
          >
            {text.acceptLabel}
          </button>
          <button
            ref={declineRef}
            type="button"
            className={styles.declineBtn}
            disabled={!hasRead}
            onClick={decline}
          >
            {text.declineLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
