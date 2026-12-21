// Plain helpers for the visitor consent feature. No React in this file.

// change this when consent/terms.md changes: everyone is asked again
export const TERMS_VERSION = "1.0";

const CONSENT_KEY = "consent";
const NICKNAME_KEY = "nickname";
const DECLINED_KEY = "consent-declined";

const ADMIN_PATHS = ["/adminlogin", "/adminverify", "/nimda"];

export type Consent = { status: "accepted"; version: string; date: string };

// the pop-up and nickname menu stay hidden on these pages
export function isAdminPath(pathname: string) {
  return ADMIN_PATHS.some(
    (path) => pathname === path || pathname.startsWith(path + "/"),
  );
}

// true only if the visitor accepted the CURRENT version of the terms
export function hasAcceptedCurrentTerms() {
  try {
    const saved: Partial<Consent> | null = JSON.parse(
      localStorage.getItem(CONSENT_KEY) ?? "null",
    );
    return saved?.status === "accepted" && saved.version === TERMS_VERSION;
  } catch {
    return false;
  }
}

export function saveConsent() {
  const consent: Consent = {
    status: "accepted",
    version: TERMS_VERSION,
    date: new Date().toISOString(),
  };
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
    sessionStorage.removeItem(DECLINED_KEY);
  } catch {
    // storage blocked: the choice lasts until the page is refreshed
  }
}

// removes everything this feature stores in the browser
export function clearConsent() {
  try {
    localStorage.removeItem(CONSENT_KEY);
    localStorage.removeItem(NICKNAME_KEY);
    sessionStorage.removeItem(DECLINED_KEY);
  } catch {
    // storage blocked: nothing was saved
  }
}

export function readDeclined() {
  try {
    return sessionStorage.getItem(DECLINED_KEY) === "true";
  } catch {
    return false;
  }
}

export function saveDeclined() {
  try {
    sessionStorage.setItem(DECLINED_KEY, "true");
  } catch {
    // storage blocked: the pop-up shows again after a refresh
  }
}

export function generateNickname() {
  return "Visitor-" + Math.floor(1000 + Math.random() * 9000);
}

// returns an error message, or null when the nickname is fine
export function validateNickname(nickname: string) {
  const length = nickname.trim().length;
  if (length === 0) return "Enter a nickname.";
  if (length < 3 || length > 20) return "Use 3 to 20 characters.";
  if (!/^[\p{L}\p{M}\p{N} ._-]+$/u.test(nickname.trim())) {
    return "Use only letters, numbers, spaces, and . _ -";
  }
  return null;
}

export function saveNickname(nickname: string) {
  try {
    localStorage.setItem(NICKNAME_KEY, nickname);
  } catch {
    // storage blocked: the nickname lasts until the page is refreshed
  }
}

// returns the saved nickname, or creates and saves a default one
export function loadNickname() {
  try {
    const saved = localStorage.getItem(NICKNAME_KEY);
    if (saved && validateNickname(saved) === null) return saved;
  } catch {
    // fall through to a new nickname
  }
  const nickname = generateNickname();
  saveNickname(nickname);
  return nickname;
}
