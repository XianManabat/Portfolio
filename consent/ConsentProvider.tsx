"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  clearConsent,
  hasAcceptedCurrentTerms,
  loadNickname,
  readDeclined,
  saveConsent,
  saveDeclined,
  saveNickname,
  validateNickname,
} from "./consent";

// loading   = browser storage not read yet
// new       = no choice yet, the pop-up shows
// withdrawn = just used "Delete my info"; becomes "new" on the next visit
export type ConsentStatus =
  | "loading"
  | "new"
  | "accepted"
  | "declined"
  | "withdrawn";

type ConsentContextValue = {
  status: ConsentStatus;
  nickname: string | null;
  accept: () => void;
  decline: () => void;
  editNickname: (nickname: string) => string | null; // error message or null
  deleteMyInfo: () => void;
};

const ConsentContext = createContext<ConsentContextValue | null>(null);

export function useConsent() {
  const value = useContext(ConsentContext);
  if (!value) throw new Error("useConsent must be used inside ConsentProvider");
  return value;
}

export function ConsentProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<ConsentStatus>("loading");
  const [nickname, setNickname] = useState<string | null>(null);

  // storage exists only in the browser, so read it after the first render
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    if (hasAcceptedCurrentTerms()) {
      setNickname(loadNickname());
      setStatus("accepted");
    } else {
      setStatus(readDeclined() ? "declined" : "new");
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  function accept() {
    saveConsent();
    setNickname(loadNickname());
    setStatus("accepted");
  }

  function decline() {
    clearConsent(); // also drops data from an older accepted version
    saveDeclined();
    setNickname(null);
    setStatus("declined");
  }

  function editNickname(newNickname: string) {
    const error = validateNickname(newNickname);
    if (error) return error;
    saveNickname(newNickname.trim());
    setNickname(newNickname.trim());
    return null;
  }

  function deleteMyInfo() {
    // TODO: call the API here to delete this visitor's nickname, visits and
    // ratings from the database, before the browser data is cleared.
    clearConsent();
    setNickname(null);
    setStatus("withdrawn");
  }

  return (
    <ConsentContext
      value={{ status, nickname, accept, decline, editNickname, deleteMyInfo }}
    >
      {children}
    </ConsentContext>
  );
}
