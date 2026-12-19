// loads .env into process.env (must be first, before anything reads process.env)
require("dotenv").config();

// libraries
const express = require("express");                     // web server
const cors = require("cors");                           // lets the Next.js page (port 3000) call this server (port 4000)
const crypto = require("crypto");                       // built-in Node module for secure random values
const { createClient } = require("@supabase/supabase-js"); // used ONLY to check the password
const nodemailer = require("nodemailer");               // sends the email
const app = express();
const PORT = 4000;


// log in rules (all times are in milliseconds)
const CODE_TTL = 5 * 60 * 1000;          // code expires after 5 minutes
const SESSION_TTL = 2 * 60 * 60 * 1000;  // login lasts 2 hours
const MAX_ATTEMPTS = 3;                  // wrong codes allowed before the code is deleted

// this is the code for emailing the random strings
// the transporter logs in to Gmail once and is reused for every email
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD}
});

// supabase client for checking the password
// persistSession: false = the server never keeps a supabase login
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL_ADMIN,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

// in-memory storage (a Map is a key -> value list; it is wiped when the server restarts)
const pendingLogins = new Map(); // loginId -> { code, expiresAt, attempts }  (people who passed the password step)
const sessions = new Map();      // session token -> { expiresAt }           (people who passed the code step)

// settings shared by every cookie we set
// httpOnly: page JavaScript can't read it (safer)
// sameSite: "strict": the browser only sends it from your own site
// secure: only over https, turned on when deployed
const cookieOptions = { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production" };

// only allow requests from the Next.js page, and allow cookies (credentials) to be sent
app.use(cors({ origin: "http://localhost:3000", credentials: true }));

// turns JSON request bodies into req.body
app.use(express.json());

// reads one cookie from the request, e.g. readCookie(req, "session")
// the browser sends all cookies as one string: "loginId=abc; session=xyz"
function readCookie(req, name) {
  const cookies = req.headers.cookie || "";        // "" if there are no cookies
  for (const part of cookies.split(";")) {         // ["loginId=abc", " session=xyz"]
    const [key, ...rest] = part.trim().split("="); // key = "loginId", rest = ["abc"]
    if (key === name) return rest.join("=");       // found it: return the value
  }
  return null;                                     // not found
}

// finds the pending login for this browser, or null if missing/expired
function getPending(req) {
  const loginId = readCookie(req, "loginId");                   // which login attempt is this browser on?
  const pending = loginId ? pendingLogins.get(loginId) : null;  // look it up (ternary: condition ? yes : no)
  if (!pending) return null;                                    // never logged in, or already used/deleted
  if (pending.expiresAt < Date.now()) {                         // older than 5 minutes
    pendingLogins.delete(loginId);
    return null;
  }
  return { loginId, pending };                                  // shorthand for { loginId: loginId, pending: pending }
}

// guard (middleware): runs BEFORE a route; only lets the request through if the session cookie is valid
function requireSession(req, res, next) {
  const token = readCookie(req, "session");
  const session = token ? sessions.get(token) : null;
  if (!session || session.expiresAt < Date.now()) {   // no session, unknown token, or older than 2 hours
    if (token) sessions.delete(token);                 // clean up the expired one
    return res.status(401).json({ ok: false });        // 401 = not logged in; the route never runs
  }
  next();                                              // valid: go on to the route
}

let message = "";

app.get("/api/ping", ( req , res ) => {
    res.json("ok gumagana yung server");
});


// will be used for welcomestatement
// requireSession in the middle = only a logged-in admin can change the message
app.post("/api/message", requireSession, ( req , res ) => {
  message = req.body.text;
  res.json({ok: true});
});

// step 1: check email + password, then email a code
// replaces /api/otp/send, so no email is sent without the right password (spam protection)
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body || {};   // take email and password out of the request (never saved or logged)

  // ask supabase if the password is right
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return res.status(401).json({ ok: false, error: "Wrong email or password." }); // stop here: no code, no email
  await supabase.auth.signOut(); // don't keep the supabase session

  // cancel any older code from this browser, so only the newest code works
  const oldId = readCookie(req, "loginId");
  if (oldId) pendingLogins.delete(oldId);

  // loginId = random 64-character ID that ties the code to THIS login attempt
  const loginId = crypto.randomBytes(32).toString("hex");
  // the 6-digit code: 0..999999, padded with zeros to 6 characters
  const code = crypto.randomInt(0, 1000000).toString().padStart(6, "0");
  // save it on the server (the browser never sees the code)
  pendingLogins.set(loginId, { code, expiresAt: Date.now() + CODE_TTL, attempts: 0 });

  // email the code to your own Gmail (fixed in .env, so nobody can redirect it)
  await transporter.sendMail({
    from: process.env.GMAIL_USER,
    to: process.env.GMAIL_USER,
    subject: "Your admin login code",
    text: `Your code is ${code}`,
  });

  // give the browser ONLY the loginId, in an httpOnly cookie that expires with the code
  res.cookie("loginId", loginId, { ...cookieOptions, maxAge: CODE_TTL }); // ...spread copies cookieOptions, then adds maxAge
  res.json({ ok: true });   // never put the code in here
});

// lets the verify page check if a code is waiting for this browser
// if not, the verify page sends you back to /adminlogin
app.get("/api/otp/status", (req, res) => {
  res.json({ ok: getPending(req) !== null });
});

// step 2: check the code, then start the session
app.post("/api/otp/verify", (req, res) => {
  const found = getPending(req);   // the code saved for THIS browser's loginId
  if (!found) return res.status(401).json({ ok: false, error: "Code expired. Log in again." });
  const { loginId, pending } = found;

  // wrong code (String() makes sure we compare text with text)
  // req.body?.code: ?. gives undefined instead of crashing if there is no body
  if (String(req.body?.code) !== pending.code) {
    pending.attempts++;                          // count the wrong try
    if (pending.attempts >= MAX_ATTEMPTS) {      // 3rd wrong try: kill the code
      pendingLogins.delete(loginId);
      res.clearCookie("loginId", cookieOptions);
      return res.status(401).json({ ok: false, error: "Too many wrong tries. Log in again." });
    }
    return res.status(401).json({ ok: false, error: `Wrong code. ${MAX_ATTEMPTS - pending.attempts} tries left.` });
  }

  // correct: delete the code so it can't be used again (single-use)
  pendingLogins.delete(loginId);
  res.clearCookie("loginId", cookieOptions);

  // start the session: a new random token, saved on the server and given to the browser as a cookie
  const token = crypto.randomBytes(32).toString("hex");
  sessions.set(token, { expiresAt: Date.now() + SESSION_TTL });
  res.cookie("session", token, { ...cookieOptions, maxAge: SESSION_TTL });
  res.json({ ok: true });
});

// lets /nimda check if you're logged in (requireSession does the checking)
app.get("/api/session", requireSession, (req, res) => {
  res.json({ ok: true });
});

// log out: forget the session on the server and remove the cookie
app.post("/api/logout", (req, res) => {
  const token = readCookie(req, "session");
  if (token) sessions.delete(token);
  res.clearCookie("session", cookieOptions);
  res.json({ ok: true });
});

// public: the landing page reads the message here
app.get("/api/message", ( req , res ) => {
  res.json({ text: message});
});

// starts the server (without this, nothing runs)
app.listen(PORT, () => {
  console.log("Server working!!!");
});