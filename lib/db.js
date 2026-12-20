import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { createClient } from "@supabase/supabase-js";

let DatabaseSync;
try {
  const require = createRequire(path.join(process.cwd(), "package.json"));
  ({ DatabaseSync } = require("node:sqlite"));
} catch {
  DatabaseSync = null;
}

const IS_VERCEL = !!process.env.VERCEL;
const DATA_DIR = IS_VERCEL ? path.join("/tmp", "sohsoh-data") : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "app.db");

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const HAS_SUPABASE = !!(SUPABASE_URL && SUPABASE_KEY);

const supabase = HAS_SUPABASE ? createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } }) : null;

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
  galleryTitle: "My Beautiful Soh Soh",
  gallerySubtitle: "Every photo of you is a reminder of how lucky I am to love you. 🌸",
  galleryFooter: "You are beautiful in every single moment, Soh Soh. 💗",
  meterTitle: "The Love Meter",
  meterQuestion: "How much do I love you, Soh Soh?",
  reasonsTitle: "Why I Love You So Much, Soh Soh",
  memoriesTitle: "Our Beautiful Memories",
  memoriesSubtitle: "Every moment with you becomes a memory I treasure forever. 💕",
  quotesTitle: "Love Quotes For You 💬",
  gardenTitle: "A Rose Garden For Soh Soh 🌹",
  gardenSubtitle: "Click anywhere to plant a rose for my beautiful Soh Soh...",
  loveLetterTitle: "A Love Letter For Soh Soh 💌",
  loveLetterGreeting: "My Dearest Soh Soh,",
  loveLetterBody: "From the moment you came into my life, everything started to feel more beautiful. Your smile lights up my world like the softest sunshine after a long night, and your laugh is the sweetest melody I have ever known. You are the peace my heart was looking for, and the happiness I never want to lose.\n\nEvery day with you feels special. Your kindness, your strength, your gentle heart, and the way you see the world inspire me more than you know. I find myself falling in love with you again and again — in every conversation, every little moment, and every memory we share.\n\nSoh Soh, I promise to cherish you, support you, and love you with all that I am. You are my favorite person, my sweetest thought, and my forever. Thank you for being you, and thank you for making my world so much brighter.",
  loveLetterSign: "Aung Pyae Sone 💖",
  datesTitle: "Our Special Dates",
  herBirthdayLabel: "Soh Soh's Birthday",
  herBirthdayText: "July 30, 2002",
  myBirthdayLabel: "My Birthday",
  myBirthdayText: "October 13, 2002",
  timelineTitle: "Our Story 💕",
  timelineSubtitle: "Every chapter of us is my favorite.",
  finalTitle: "So How Much Do I Love You, Soh Soh?",
  finalText: "I love you more than words can express, more than numbers can count, more than time can measure. My love for you, Soh Soh, is as endless as the universe, as deep as the ocean, and as bright as the stars.",
  footerText: "Made with 💜 by Aung Pyae Sone for Soh Soh (Ei Wai Lwin Htet)",
  footerDates: "Her birthday: 30 July 2002 • My birthday: 13 October 2002",
  themeColor: "#E11D68",
  bgColor: "#FFF5F8",
  fontStyle: "romantic",
  adminEmail: "aungpyaesone.sohsoh@gmail.com",
  adminPassword: "119121",
  adminPassword2: "114000",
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

function migrate(sqlite) {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS pages (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, visible INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS photos (id INTEGER PRIMARY KEY AUTOINCREMENT, src TEXT NOT NULL, category TEXT NOT NULL DEFAULT 'memories', caption TEXT NOT NULL DEFAULT '', visible INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS garden_plants (id INTEGER PRIMARY KEY AUTOINCREMENT, x REAL NOT NULL, y REAL NOT NULL, flower TEXT NOT NULL, size REAL NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, created_at TEXT NOT NULL);
  `);
}

function ensureSetting(sqlite, key, value) {
  const row = sqlite.prepare("SELECT key FROM settings WHERE key = ?").get(key);
  if (!row) sqlite.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run(key, String(value));
}
function upsertSettingSqlite(sqlite, key, value) {
  sqlite.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(key, String(value));
}

function seed(sqlite) {
  upsertSettingSqlite(sqlite, "adminEmail", "aungpyaesone.sohsoh@gmail.com");
  upsertSettingSqlite(sqlite, "adminPassword", "119121");
  upsertSettingSqlite(sqlite, "adminPassword2", "114000");
  const settingCount = sqlite.prepare("SELECT COUNT(*) as c FROM settings").get().c;
  if (settingCount === 0) {
    const stmt = sqlite.prepare("INSERT INTO settings (key, value) VALUES (?, ?)");
    for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) stmt.run(k, String(v));
  } else {
    for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) ensureSetting(sqlite, k, v);
  }
  const pageCount = sqlite.prepare("SELECT COUNT(*) as c FROM pages").get().c;
  if (pageCount === 0) {
    const stmt = sqlite.prepare("INSERT INTO pages (slug, title, visible, sort_order) VALUES (?, ?, ?, ?)");
    for (const p of DEFAULT_PAGES) stmt.run(p.slug, p.title, p.visible, p.sort_order);
  }
  const photoCount = sqlite.prepare("SELECT COUNT(*) as c FROM photos").get().c;
  if (photoCount === 0) {
    const stmt = sqlite.prepare("INSERT INTO photos (src, category, caption, visible, sort_order) VALUES (?, ?, ?, ?, ?)");
    for (const p of DEFAULT_PHOTOS) stmt.run(p.src, p.category, p.caption, p.visible, p.sort_order);
  }
}

// ---------- Settings ----------
export async function getSettings() {
  if (HAS_SUPABASE) {
    try {
      const { data, error } = await supabase.from("settings").select("key,value");
      if (error) throw error;
      return { ...DEFAULT_SETTINGS, ...Object.fromEntries((data || []).map((r) => [r.key, r.value])) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }
  try {
    const rows = getDb().prepare("SELECT key, value FROM settings").all();
    return { ...DEFAULT_SETTINGS, ...Object.fromEntries(rows.map((r) => [r.key, r.value])) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function getSetting(key) {
  if (HAS_SUPABASE) {
    try {
      const { data, error } = await supabase.from("settings").select("value").eq("key", key).maybeSingle();
      if (error) throw error;
      return data?.value ?? DEFAULT_SETTINGS[key] ?? null;
    } catch {
      return DEFAULT_SETTINGS[key] ?? null;
    }
  }
  try {
    const row = getDb().prepare("SELECT value FROM settings WHERE key = ?").get(key);
    return row?.value ?? DEFAULT_SETTINGS[key] ?? null;
  } catch {
    return DEFAULT_SETTINGS[key] ?? null;
  }
}

export async function setSetting(key, value) {
  if (HAS_SUPABASE) {
    const { error } = await supabase.from("settings").upsert({ key, value: String(value) }, { onConflict: "key" });
    if (error) throw error;
    return;
  }
  getDb().prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(key, String(value));
}

// ---------- Pages ----------
export async function getPages() {
  if (HAS_SUPABASE) {
    try {
      const { data, error } = await supabase.from("pages").select("*").order("sort_order", { ascending: true }).order("id", { ascending: true });
      if (error) throw error;
      return data || DEFAULT_PAGES;
    } catch {
      return DEFAULT_PAGES;
    }
  }
  try {
    return getDb().prepare("SELECT * FROM pages ORDER BY sort_order ASC, id ASC").all();
  } catch {
    return DEFAULT_PAGES;
  }
}

export async function getVisiblePages() {
  if (HAS_SUPABASE) {
    try {
      const { data, error } = await supabase.from("pages").select("*").eq("visible", 1).order("sort_order", { ascending: true }).order("id", { ascending: true });
      if (error) throw error;
      return data || DEFAULT_PAGES.filter((p) => p.visible === 1);
    } catch {
      return DEFAULT_PAGES.filter((p) => p.visible === 1);
    }
  }
  try {
    return getDb().prepare("SELECT * FROM pages WHERE visible = 1 ORDER BY sort_order ASC, id ASC").all();
  } catch {
    return DEFAULT_PAGES.filter((p) => p.visible === 1);
  }
}

export async function updatePage(id, fields) {
  if (HAS_SUPABASE) {
    const payload = {};
    if (fields.title !== undefined) payload.title = fields.title;
    if (fields.visible !== undefined) payload.visible = fields.visible ? 1 : 0;
    if (fields.sort_order !== undefined) payload.sort_order = Number(fields.sort_order) || 0;
    const { data, error } = await supabase.from("pages").update(payload).eq("id", id).select("*").maybeSingle();
    if (error) throw error;
    return data;
  }
  const sqlite = getDb();
  const current = sqlite.prepare("SELECT * FROM pages WHERE id = ?").get(id);
  if (!current) return null;
  const next = { ...current, ...fields };
  sqlite.prepare("UPDATE pages SET title=?, visible=?, sort_order=? WHERE id=?").run(next.title, next.visible ? 1 : 0, Number(next.sort_order) || 0, id);
  return sqlite.prepare("SELECT * FROM pages WHERE id = ?").get(id);
}

export async function addPage({ slug, title, visible = 1, sort_order = 0 }) {
  if (HAS_SUPABASE) {
    const { data, error } = await supabase.from("pages").insert({ slug, title, visible: visible ? 1 : 0, sort_order: Number(sort_order) || 0 }).select("*").single();
    if (error) throw error;
    return data;
  }
  const sqlite = getDb();
  const info = sqlite.prepare("INSERT INTO pages (slug, title, visible, sort_order) VALUES (?, ?, ?, ?)").run(slug, title, visible ? 1 : 0, Number(sort_order) || 0);
  return sqlite.prepare("SELECT * FROM pages WHERE id = ?").get(Number(info.lastInsertRowid));
}

export async function deletePage(id) {
  if (HAS_SUPABASE) {
    const { error } = await supabase.from("pages").delete().eq("id", id);
    if (error) throw error;
    return;
  }
  getDb().prepare("DELETE FROM pages WHERE id = ?").run(id);
}

// ---------- Photos ----------
export async function getPhotos({ includeHidden = false, category = null } = {}) {
  if (HAS_SUPABASE) {
    try {
      let q = supabase.from("photos").select("*").order("sort_order", { ascending: true }).order("id", { ascending: true });
      if (!includeHidden) q = q.eq("visible", 1);
      if (category) q = q.eq("category", category);
      const { data, error } = await q;
      if (error) throw error;
      return data || [];
    } catch {
      return DEFAULT_PHOTOS.filter((p) => (includeHidden || p.visible === 1) && (!category || p.category === category));
    }
  }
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

export async function getPhotoCategories(includeHidden = false) {
  const photos = await getPhotos({ includeHidden });
  return Array.from(new Set(photos.map((p) => p.category).filter(Boolean)));
}

export async function updatePhoto(id, fields) {
  if (HAS_SUPABASE) {
    const payload = {};
    if (fields.category !== undefined) payload.category = fields.category;
    if (fields.caption !== undefined) payload.caption = fields.caption ?? "";
    if (fields.visible !== undefined) payload.visible = fields.visible ? 1 : 0;
    if (fields.sort_order !== undefined) payload.sort_order = Number(fields.sort_order) || 0;
    if (fields.src !== undefined) payload.src = fields.src;
    const { data, error } = await supabase.from("photos").update(payload).eq("id", id).select("*").maybeSingle();
    if (error) throw error;
    return data;
  }
  const sqlite = getDb();
  const current = sqlite.prepare("SELECT * FROM photos WHERE id = ?").get(id);
  if (!current) return null;
  const next = { ...current, ...fields };
  sqlite.prepare("UPDATE photos SET category=?, caption=?, visible=?, sort_order=? WHERE id=?")
    .run(next.category, next.caption ?? "", next.visible ? 1 : 0, Number(next.sort_order) || 0, id);
  return sqlite.prepare("SELECT * FROM photos WHERE id = ?").get(id);
}

export async function addPhoto({ src, category = "memories", caption = "", visible = 1, sort_order = 0 }) {
  if (HAS_SUPABASE) {
    const { data, error } = await supabase.from("photos").insert({ src, category, caption, visible: visible ? 1 : 0, sort_order: Number(sort_order) || 0 }).select("*").single();
    if (error) throw error;
    return data;
  }
  const sqlite = getDb();
  const info = sqlite.prepare("INSERT INTO photos (src, category, caption, visible, sort_order) VALUES (?, ?, ?, ?, ?)")
    .run(src, category, caption, visible ? 1 : 0, Number(sort_order) || 0);
  return sqlite.prepare("SELECT * FROM photos WHERE id = ?").get(Number(info.lastInsertRowid));
}

export async function deletePhoto(id) {
  if (HAS_SUPABASE) {
    const { error } = await supabase.from("photos").delete().eq("id", id);
    if (error) throw error;
    return;
  }
  getDb().prepare("DELETE FROM photos WHERE id = ?").run(id);
}

// ---------- Rose garden ----------
export async function getGardenPlants() {
  if (HAS_SUPABASE) {
    const { data, error } = await supabase.from("garden_plants").select("*").order("id", { ascending: true });
    if (error) throw error;
    return data || [];
  }
  return getDb().prepare("SELECT * FROM garden_plants ORDER BY id ASC").all();
}

export async function addGardenPlant({ x, y, flower, size }) {
  const plant = { x: Number(x), y: Number(y), flower: String(flower), size: Number(size) };
  if (HAS_SUPABASE) {
    const { data, error } = await supabase.from("garden_plants").insert(plant).select("*").single();
    if (error) throw error;
    return data;
  }
  const createdAt = new Date().toISOString();
  const result = getDb().prepare("INSERT INTO garden_plants (x, y, flower, size, created_at) VALUES (?, ?, ?, ?, ?)").run(plant.x, plant.y, plant.flower, plant.size, createdAt);
  return getDb().prepare("SELECT * FROM garden_plants WHERE id = ?").get(Number(result.lastInsertRowid));
}

export async function clearGardenPlants() {
  if (HAS_SUPABASE) {
    const { error } = await supabase.from("garden_plants").delete().gte("id", 0);
    if (error) throw error;
    return;
  }
  getDb().prepare("DELETE FROM garden_plants").run();
}

// ---------- Sessions ----------
export async function createSession() {
  const token = crypto.randomBytes(24).toString("hex");
  if (HAS_SUPABASE) {
    try {
      await supabase.from("sessions").insert({ token, created_at: new Date().toISOString() });
      return token;
    } catch {
      return token;
    }
  }
  try {
    getDb().prepare("INSERT INTO sessions (token, created_at) VALUES (?, ?)").run(token, new Date().toISOString());
  } catch {}
  return token;
}

export async function hasSession(token) {
  if (!token) return false;
  if (HAS_SUPABASE) {
    try {
      const { data, error } = await supabase.from("sessions").select("token").eq("token", token).maybeSingle();
      if (error) return false;
      return !!data;
    } catch {
      return false;
    }
  }
  try {
    const row = getDb().prepare("SELECT token FROM sessions WHERE token = ?").get(token);
    return !!row;
  } catch {
    return false;
  }
}

export async function deleteSession(token) {
  if (!token) return;
  if (HAS_SUPABASE) {
    try { await supabase.from("sessions").delete().eq("token", token); } catch {}
    return;
  }
  try { getDb().prepare("DELETE FROM sessions WHERE token = ?").run(token); } catch {}
}

export async function verifyAdminLogin(email, password) {
  const realEmail = String(await getSetting("adminEmail") || "aungpyaesone.sohsoh@gmail.com").trim().toLowerCase();
  const p1 = String(await getSetting("adminPassword") || "119121");
  const p2 = String(await getSetting("adminPassword2") || "114000");
  const inputEmail = String(email || "").trim().toLowerCase();
  const inputPassword = String(password || "");
  const emailOk = inputEmail === realEmail;
  const passOk = inputPassword === p1 || inputPassword === p2;
  return emailOk && passOk;
}

export function isSupabaseEnabled() {
  return HAS_SUPABASE;
}
