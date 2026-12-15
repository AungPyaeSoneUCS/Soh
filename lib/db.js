import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";

let DatabaseSync;
try {
  const require = createRequire(import.meta.url);
  ({ DatabaseSync } = require("node:sqlite"));
} catch {
  try {
    // fallback for environments where require is unavailable
    DatabaseSync = null;
  } catch {
    DatabaseSync = null;
  }
}

const IS_VERCEL = !!process.env.VERCEL;
const DATA_DIR = IS_VERCEL ? path.join("/tmp", "sohsoh-data") : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "app.db");

let db;
let dbError = null;

function getDb() {
  if (db) return db;
  if (dbError) throw dbError;
  try {
    if (!DatabaseSync) throw new Error("node:sqlite unavailable");
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    db = new DatabaseSync(DB_PATH);
    db.exec("PRAGMA journal_mode = WAL;");
    migrate(db);
    seed(db);
    return db;
  } catch (e) {
    dbError = e;
    throw e;
  }
}

const DEFAULT_SETTINGS = {
  siteName: "Soh Soh",
  heroTitle: "Soh Soh, How Much I Love You",
  heroSubtitle: "For the most beautiful girl in my world",
  heroTyping: "Every heartbeat of mine whispers your name...",
  heroNameLine: "Ei Wai Lwin Htet",
  heroNickname: "my lovely Soh Soh",
  loveLetterTitle: "A Love Letter For Soh Soh 💌",
  loveLetterGreeting: "My Dearest Soh Soh,",
  loveLetterBody: "From the moment you came into my life, everything started to feel more beautiful. Your smile lights up my world like the softest sunshine after a long night, and your laugh is the sweetest melody I have ever known. You are the peace my heart was looking for, and the happiness I never want to lose.\n\nEvery day with you feels special. Your kindness, your strength, your gentle heart, and the way you see the world inspire me more than you know. I find myself falling in love with you again and again — in every conversation, every little moment, and every memory we share.\n\nSoh Soh, I promise to cherish you, support you, and love you with all that I am. You are my favorite person, my sweetest thought, and my forever. Thank you for being you, and thank you for making my world so much brighter.",
  loveLetterSign: "Aung Pyae Sone 💖",
  footerText: "Made with 💜 by Aung Pyae Sone for Soh Soh (Ei Wai Lwin Htet)",
  footerDates: "Her birthday: 30 July 2002 • My birthday: 13 October 2002",
  themeColor: "#8b5cf6",
  bgColor: "#1a102f",
  fontStyle: "romantic",
  adminEmail: "aungpyaesone.sohsoh@gmail.com",
  adminPassword: "119121",
  adminPassword2: "114000",
  finalTitle: "So How Much Do I Love You, Soh Soh?",
  finalText: "I love you more than words can express, more than numbers can count, more than time can measure. My love for you, Soh Soh, is as endless as the universe, as deep as the ocean, and as bright as the stars.",
};

const DEFAULT_PAGES = [
  { id: 1, slug: "home", title: "Home", visible: 1, sort_order: 0 },
  { id: 2, slug: "gallery", title: "Photos", visible: 1, sort_order: 1 },
  { id: 3, slug: "meter", title: "Love Meter", visible: 1, sort_order: 2 },
  { id: 4, slug: "reasons", title: "Reasons", visible: 1, sort_order: 3 },
  { id: 5, slug: "memories", title: "Memories", visible: 1, sort_order: 4 },
  { id: 6, slug: "quotes", title: "Quotes", visible: 1, sort_order: 5 },
  { id: 7, slug: "garden", title: "Rose Garden", visible: 1, sort_order: 6 },
  { id: 8, slug: "letter", title: "Love Letter", visible: 1, sort_order: 7 },
  { id: 9, slug: "dates", title: "Special Dates", visible: 1, sort_order: 8 },
  { id: 10, slug: "timeline", title: "Our Story", visible: 1, sort_order: 9 },
];

const DEFAULT_PHOTOS = [
  { id: 1, src: "/photo/001.jpg", category: "featured", caption: "Soh Soh", visible: 1, sort_order: 0 },
  { id: 2, src: "/photo/002.jpg", category: "memories", caption: "Beautiful moment", visible: 1, sort_order: 1 },
  { id: 3, src: "/photo/003.jpg", category: "memories", caption: "Sweet smile", visible: 1, sort_order: 2 },
  { id: 4, src: "/photo/004.jpg", category: "memories", caption: "Lovely", visible: 1, sort_order: 3 },
  { id: 5, src: "/photo/005.jpg", category: "cute", caption: "Cute moment", visible: 1, sort_order: 4 },
  { id: 6, src: "/photo/006.jpg", category: "cute", caption: "So cute", visible: 1, sort_order: 5 },
  { id: 7, src: "/photo/007.jpg", category: "memories", caption: "Memory", visible: 1, sort_order: 6 },
  { id: 8, src: "/photo/008.jpg", category: "memories", caption: "Precious", visible: 1, sort_order: 7 },
  { id: 9, src: "/photo/009.jpg", category: "special", caption: "Special day", visible: 1, sort_order: 8 },
  { id: 10, src: "/photo/010.jpg", category: "special", caption: "Special moment", visible: 1, sort_order: 9 },
  { id: 11, src: "/photo/011.jpg", category: "cute", caption: "Sweet", visible: 1, sort_order: 10 },
  { id: 12, src: "/photo/012.jpg", category: "memories", caption: "My favorite", visible: 1, sort_order: 11 },
];

function migrate(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS pages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      visible INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      src TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'memories',
      caption TEXT NOT NULL DEFAULT '',
      visible INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      created_at TEXT NOT NULL
    );
  `);
}

function ensureSetting(db, key, value) {
  const row = db.prepare("SELECT key FROM settings WHERE key = ?").get(key);
  if (!row) db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run(key, String(value));
}

function upsertSetting(db, key, value) {
  db.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(key, String(value));
}

function seed(db) {
  // enforce requested admin credentials
  upsertSetting(db, "adminEmail", "aungpyaesone.sohsoh@gmail.com");
  upsertSetting(db, "adminPassword", "119121");
  upsertSetting(db, "adminPassword2", "114000");

  const settingCount = db.prepare("SELECT COUNT(*) as c FROM settings").get().c;
  if (settingCount === 0) {
    const defaults = {
      siteName: "Soh Soh",
      heroTitle: "Soh Soh, How Much I Love You",
      heroSubtitle: "For the most beautiful girl in my world",
      heroTyping: "Every heartbeat of mine whispers your name...",
      heroNameLine: "Ei Wai Lwin Htet",
      heroNickname: "my lovely Soh Soh",
      loveLetterTitle: "A Love Letter For Soh Soh 💌",
      loveLetterGreeting: "My Dearest Soh Soh,",
      loveLetterBody: "From the moment you came into my life, everything started to feel more beautiful. Your smile lights up my world like the softest sunshine after a long night, and your laugh is the sweetest melody I have ever known. You are the peace my heart was looking for, and the happiness I never want to lose.\n\nEvery day with you feels special. Your kindness, your strength, your gentle heart, and the way you see the world inspire me more than you know. I find myself falling in love with you again and again — in every conversation, every little moment, and every memory we share.\n\nSoh Soh, I promise to cherish you, support you, and love you with all that I am. You are my favorite person, my sweetest thought, and my forever. Thank you for being you, and thank you for making my world so much brighter.",
      loveLetterSign: "Aung Pyae Sone 💖",
      footerText: "Made with 💜 by Aung Pyae Sone for Soh Soh (Ei Wai Lwin Htet)",
      footerDates: "Her birthday: 30 July 2002 • My birthday: 13 October 2002",
      themeColor: "#8b5cf6",
      bgColor: "#1a102f",
      fontStyle: "romantic",
      adminEmail: "aungpyaesone.sohsoh@gmail.com",
      adminPassword: "119121",
      adminPassword2: "114000",
      finalTitle: "So How Much Do I Love You, Soh Soh?",
      finalText: "I love you more than words can express, more than numbers can count, more than time can measure. My love for you, Soh Soh, is as endless as the universe, as deep as the ocean, and as bright as the stars.",
    };
    const stmt = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)");
    for (const [k, v] of Object.entries(defaults)) stmt.run(k, String(v));
  }

  const pageCount = db.prepare("SELECT COUNT(*) as c FROM pages").get().c;
  if (pageCount === 0) {
    const pages = [
      ["home", "Home", 1, 0],
      ["gallery", "Photos", 1, 1],
      ["meter", "Love Meter", 1, 2],
      ["reasons", "Reasons", 1, 3],
      ["memories", "Memories", 1, 4],
      ["quotes", "Quotes", 1, 5],
      ["garden", "Rose Garden", 1, 6],
      ["letter", "Love Letter", 1, 7],
      ["dates", "Special Dates", 1, 8],
      ["timeline", "Our Story", 1, 9],
    ];
    const stmt = db.prepare("INSERT INTO pages (slug, title, visible, sort_order) VALUES (?, ?, ?, ?)");
    for (const p of pages) stmt.run(...p);
  }

  const photoCount = db.prepare("SELECT COUNT(*) as c FROM photos").get().c;
  if (photoCount === 0) {
    const photos = [
      ["/photo/001.jpg", "featured", "Soh Soh", 1, 0],
      ["/photo/002.jpg", "memories", "Beautiful moment", 1, 1],
      ["/photo/003.jpg", "memories", "Sweet smile", 1, 2],
      ["/photo/004.jpg", "memories", "Lovely", 1, 3],
      ["/photo/005.jpg", "cute", "Cute moment", 1, 4],
      ["/photo/006.jpg", "cute", "So cute", 1, 5],
      ["/photo/007.jpg", "memories", "Memory", 1, 6],
      ["/photo/008.jpg", "memories", "Precious", 1, 7],
      ["/photo/009.jpg", "special", "Special day", 1, 8],
      ["/photo/010.jpg", "special", "Special moment", 1, 9],
      ["/photo/011.jpg", "cute", "Sweet", 1, 10],
      ["/photo/012.jpg", "memories", "My favorite", 1, 11],
    ];
    const stmt = db.prepare("INSERT INTO photos (src, category, caption, visible, sort_order) VALUES (?, ?, ?, ?, ?)");
    for (const p of photos) stmt.run(...p);
  }
}

export function getSettings() {
  try {
    const rows = getDb().prepare("SELECT key, value FROM settings").all();
    return { ...DEFAULT_SETTINGS, ...Object.fromEntries(rows.map((r) => [r.key, r.value])) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function getSetting(key) {
  try {
    const row = getDb().prepare("SELECT value FROM settings WHERE key = ?").get(key);
    return row?.value ?? DEFAULT_SETTINGS[key] ?? null;
  } catch {
    return DEFAULT_SETTINGS[key] ?? null;
  }
}

export function setSetting(key, value) {
  getDb().prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(key, String(value));
}

export function getPages() {
  try {
    return getDb().prepare("SELECT * FROM pages ORDER BY sort_order ASC, id ASC").all();
  } catch {
    return DEFAULT_PAGES;
  }
}

export function getVisiblePages() {
  try {
    return getDb().prepare("SELECT * FROM pages WHERE visible = 1 ORDER BY sort_order ASC, id ASC").all();
  } catch {
    return DEFAULT_PAGES.filter((p) => p.visible === 1);
  }
}

export function updatePage(id, fields) {
  const db = getDb();
  const current = db.prepare("SELECT * FROM pages WHERE id = ?").get(id);
  if (!current) return null;
  const next = { ...current, ...fields };
  db.prepare("UPDATE pages SET title=?, visible=?, sort_order=? WHERE id=?").run(next.title, next.visible ? 1 : 0, Number(next.sort_order) || 0, id);
  return db.prepare("SELECT * FROM pages WHERE id = ?").get(id);
}

export function addPage({ slug, title, visible = 1, sort_order = 0 }) {
  const db = getDb();
  const info = db.prepare("INSERT INTO pages (slug, title, visible, sort_order) VALUES (?, ?, ?, ?)").run(slug, title, visible ? 1 : 0, Number(sort_order) || 0);
  return db.prepare("SELECT * FROM pages WHERE id = ?").get(Number(info.lastInsertRowid));
}

export function deletePage(id) {
  getDb().prepare("DELETE FROM pages WHERE id = ?").run(id);
}

export function getPhotos({ includeHidden = false, category = null } = {}) {
  try {
    let sql = "SELECT * FROM photos";
    const where = [];
    const args = [];
    if (!includeHidden) { where.push("visible = 1"); }
    if (category) { where.push("category = ?"); args.push(category); }
    if (where.length) sql += " WHERE " + where.join(" AND ");
    sql += " ORDER BY sort_order ASC, id ASC";
    return getDb().prepare(sql).all(...args);
  } catch {
    return DEFAULT_PHOTOS.filter((p) => (includeHidden || p.visible === 1) && (!category || p.category === category));
  }
}

export function getPhotoCategories(includeHidden = false) {
  try {
    const sql = includeHidden
      ? "SELECT DISTINCT category FROM photos ORDER BY category ASC"
      : "SELECT DISTINCT category FROM photos WHERE visible = 1 ORDER BY category ASC";
    return getDb().prepare(sql).all().map((r) => r.category);
  } catch {
    return Array.from(new Set(DEFAULT_PHOTOS.filter((p) => includeHidden || p.visible === 1).map((p) => p.category)));
  }
}

export function updatePhoto(id, fields) {
  const db = getDb();
  const current = db.prepare("SELECT * FROM photos WHERE id = ?").get(id);
  if (!current) return null;
  const next = { ...current, ...fields };
  db.prepare("UPDATE photos SET category=?, caption=?, visible=?, sort_order=? WHERE id=?")
    .run(next.category, next.caption ?? "", next.visible ? 1 : 0, Number(next.sort_order) || 0, id);
  return db.prepare("SELECT * FROM photos WHERE id = ?").get(id);
}

export function addPhoto({ src, category = "memories", caption = "", visible = 1, sort_order = 0 }) {
  const db = getDb();
  const info = db.prepare("INSERT INTO photos (src, category, caption, visible, sort_order) VALUES (?, ?, ?, ?, ?)")
    .run(src, category, caption, visible ? 1 : 0, Number(sort_order) || 0);
  return db.prepare("SELECT * FROM photos WHERE id = ?").get(Number(info.lastInsertRowid));
}

export function deletePhoto(id) {
  getDb().prepare("DELETE FROM photos WHERE id = ?").run(id);
}

export function createSession() {
  const token = crypto.randomBytes(24).toString("hex");
  getDb().prepare("INSERT INTO sessions (token, created_at) VALUES (?, ?)").run(token, new Date().toISOString());
  return token;
}

export function hasSession(token) {
  if (!token) return false;
  const row = getDb().prepare("SELECT token FROM sessions WHERE token = ?").get(token);
  return !!row;
}

export function deleteSession(token) {
  if (!token) return;
  getDb().prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

export function verifyAdminLogin(email, password) {
  const realEmail = String(getSetting("adminEmail") || "aungpyaesone.sohsoh@gmail.com").trim().toLowerCase();
  const p1 = String(getSetting("adminPassword") || "119121");
  const p2 = String(getSetting("adminPassword2") || "114000");
  const inputEmail = String(email || "").trim().toLowerCase();
  const inputPassword = String(password || "");
  const emailOk = inputEmail === realEmail;
  const passOk = inputPassword === p1 || inputPassword === p2;
  return emailOk && passOk;
}
