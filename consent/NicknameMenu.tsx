"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { isAdminPath } from "./consent";
import { useConsent } from "./ConsentProvider";
import styles from "./NicknameMenu.module.css";

export default function NicknameMenu() {
  const { status } = useConsent();
  const pathname = usePathname();

  if (status !== "accepted" || isAdminPath(pathname)) return null;
  return <Menu />;
}

function Menu() {
  const { nickname, editNickname, deleteMyInfo } = useConsent();
  const [view, setView] = useState<"closed" | "menu" | "edit" | "confirm">(
    "closed",
  );
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const wrapperRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const editRef = useRef<HTMLButtonElement>(null);
  const deleteRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLDialogElement>(null);

  // close on Esc or a click outside, only while something is open
  useEffect(() => {
    if (view === "closed") return;

    function handlePointerDown(e: PointerEvent) {
      if (!wrapperRef.current?.contains(e.target as Node)) setView("closed");
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setView("closed");
      toggleRef.current?.focus();
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [view]);

  useEffect(() => {
    if (view === "confirm" && !confirmRef.current?.open) {
      confirmRef.current?.showModal();
    }
  }, [view]);

  function close() {
    setView("closed");
    toggleRef.current?.focus();
  }

  function startEdit() {
    setDraft(nickname ?? "");
    setError(null);
    setView("edit");
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault(); // stop the form from reloading the page
    const problem = editNickname(draft);
    setError(problem);
    if (!problem) close();
  }

  // the menu has two items, so either arrow moves to the other one
  function handleArrows(e: React.KeyboardEvent) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const next = e.target === editRef.current ? deleteRef : editRef;
    next.current?.focus();
  }

  return (
    <nav ref={wrapperRef} className={styles.wrapper} aria-label="Visitor">
      <button
        ref={toggleRef}
        type="button"
        className={styles.nicknameBtn}
        aria-haspopup="menu"
        aria-expanded={view === "menu"}
        onClick={() => setView(view === "closed" ? "menu" : "closed")}
      >
        {nickname}
      </button>

      {view === "menu" && (
        <div
          role="menu"
          aria-label="Nickname options"
          className={styles.panel}
          onKeyDown={handleArrows}
        >
          <button
            ref={editRef}
            type="button"
            role="menuitem"
            autoFocus
            className={styles.menuItem}
            onClick={startEdit}
          >
            Edit nickname
          </button>
          <button
            ref={deleteRef}
            type="button"
            role="menuitem"
            className={styles.menuItem}
            onClick={() => setView("confirm")}
          >
            Delete my info
          </button>
        </div>
      )}

      {view === "edit" && (
        <form className={styles.panel} onSubmit={handleSave}>
          <label htmlFor="nickname-input" className={styles.label}>
            Edit nickname
          </label>
          <input
            id="nickname-input"
            className={styles.input}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            autoFocus
            autoComplete="off"
            aria-invalid={error !== null}
            aria-describedby="nickname-error"
          />
          <p id="nickname-error" role="alert" className={styles.error}>
            {error}
          </p>
          <button type="submit" className={styles.saveBtn}>
            Save
          </button>
        </form>
      )}

      {view === "confirm" && (
        <dialog
          ref={confirmRef}
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-text"
          className={styles.confirm}
          onClose={close}
        >
          <p id="delete-text">
            This will delete your nickname, visits and ratings. Continue?
          </p>
          <div className={styles.confirmButtons}>
            <button
              type="button"
              className={styles.yesBtn}
              onClick={deleteMyInfo}
            >
              Yes
            </button>
            <button
              type="button"
              autoFocus
              className={styles.cancelBtn}
              onClick={() => confirmRef.current?.close()}
            >
              Cancel
            </button>
          </div>
        </dialog>
      )}
    </nav>
  );
}
