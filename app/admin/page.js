"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const PARTS = [
  { id: "overview", label: "Overview", icon: "✨" },
  { id: "home", label: "Home / Hero", icon: "🏠" },
  { id: "gallery", label: "Gallery", icon: "🖼️" },
  { id: "meter", label: "Love Meter", icon: "💗" },
  { id: "reasons", label: "Reasons", icon: "💌" },
  { id: "memories", label: "Memories", icon: "🫶" },
  { id: "quotes", label: "Quotes", icon: "💬" },
  { id: "garden", label: "Rose Garden", icon: "🌹" },
  { id: "letter", label: "Love Letter", icon: "📜" },
  { id: "dates", label: "Special Dates", icon: "📅" },
  { id: "timeline", label: "Our Story", icon: "🕰️" },
  { id: "pages", label: "Pages / Menu", icon: "📑" },
  { id: "mobile-footer", label: "Mobile Footer", icon: "📱" },
  { id: "theme", label: "Theme / Design", icon: "🎨" },
];

const MOBILE_TAB_OPTIONS = [
  { key: "home", label: "Home", icon: "🏠" },
  { key: "gallery", label: "Photos", icon: "🖼️" },
  { key: "meter", label: "Meter", icon: "💗" },
  { key: "reasons", label: "Reasons", icon: "💌" },
  { key: "memories", label: "Memories", icon: "🫶" },
  { key: "quotes", label: "Quotes", icon: "💬" },
  { key: "garden", label: "Garden", icon: "🌹" },
  { key: "letter", label: "Letter", icon: "📜" },
  { key: "dates", label: "Dates", icon: "📅" },
  { key: "timeline", label: "Story", icon: "🕰️" },
  { key: "gift", label: "Gifts", icon: "🎁" },
  { key: "more", label: "More", icon: "⋯" },
];

const DEFAULT_MOBILE_TABS = ["home", "gallery", "memories", "gift", "more"];

const FIELD_GROUPS = {
  home: [
    ["siteName", "Site name (navbar/brand)"],
    ["heroTitle", "Hero title"],
    ["heroSubtitle", "Hero subtitle"],
    ["heroTyping", "Typing text"],
    ["heroNameLine", "Name line"],
    ["heroNickname", "Nickname line"],
  ],
  gallery: [
    ["galleryTitle", "Gallery title"],
    ["gallerySubtitle", "Gallery subtitle"],
    ["galleryFooter", "Gallery footer text"],
  ],
  meter: [
    ["meterTitle", "Love meter title"],
    ["meterQuestion", "Love meter question"],
  ],
  reasons: [
    ["reasonsTitle", "Reasons section title"],
  ],
  memories: [
    ["memoriesTitle", "Memories title"],
    ["memoriesSubtitle", "Memories subtitle"],
  ],
  quotes: [
    ["quotesTitle", "Quotes title"],
  ],
  garden: [
    ["gardenTitle", "Garden title"],
    ["gardenSubtitle", "Garden subtitle"],
  ],
  letter: [
    ["loveLetterTitle", "Letter title"],
    ["loveLetterGreeting", "Greeting"],
    ["loveLetterSign", "Signature"],
  ],
  dates: [
    ["datesTitle", "Dates section title"],
    ["herBirthdayLabel", "Her birthday label"],
    ["herBirthdayText", "Her birthday date/text"],
    ["myBirthdayLabel", "My birthday label"],
    ["myBirthdayText", "My birthday date/text"],
  ],
  timeline: [
    ["timelineTitle", "Timeline title"],
    ["timelineSubtitle", "Timeline subtitle"],
  ],
  theme: [
    ["themeColor", "Theme accent color (hex)"],
    ["bgColor", "Background color (hex)"],
    ["fontStyle", "Font style (romantic / modern)"],
    ["finalTitle", "Final section title"],
    ["footerText", "Footer text"],
    ["footerDates", "Footer dates line"],
  ],
};

function Field({ label, value, onChange, type = "text", multiline = false, placeholder = "" }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-semibold text-[#171717]" style={{ fontFamily: "Nunito, sans-serif" }}>{label}</span>
      {multiline ? (
        <textarea
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={5}
          className="w-full rounded-[12px] border-[1.5px] border-[#D4D4D4] bg-white px-4 py-3 text-[16px] text-[#171717] outline-none transition placeholder:text-[#A3A3A3] focus:border-[#D946EF] focus:ring-4 focus:ring-[#D946EF]/15"
          style={{ fontFamily: "Nunito, sans-serif" }}
        />
      ) : (
        <input
          type={type}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-[44px] w-full rounded-[12px] border-[1.5px] border-[#D4D4D4] bg-white px-4 text-[16px] text-[#171717] outline-none transition placeholder:text-[#A3A3A3] focus:border-[#D946EF] focus:ring-4 focus:ring-[#D946EF]/15"
          style={{ fontFamily: "Nunito, sans-serif" }}
        />
      )}
    </label>
  );
}

function MobileFooterPicker({ value, onChange, onSave, saving }) {
  const selected = String(value || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter((key) => MOBILE_TAB_OPTIONS.some((o) => o.key === key))
    .slice(0, 5);

  const toggle = (key) => {
    if (selected.includes(key)) onChange(selected.filter((k) => k !== key).join(","));
    else if (selected.length < 5) onChange([...selected, key].join(","));
  };

  const move = (key, direction) => {
    const index = selected.indexOf(key);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= selected.length) return;
    const next = [...selected];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next.join(","));
  };

  return (
    <div className="rounded-[16px] border border-[#E5E5E5] bg-white p-5 md:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]">
      <h3 className="text-[20px] font-bold text-[#171717]" style={{ fontFamily: "Poppins, sans-serif" }}>Choose the mobile bottom footer</h3>
      <p className="mt-1 text-[14px] text-[#737373]">Pick up to 5 tabs for the Android-style bottom bar. The hamburger menu in the top bar always stays available.</p>

      <div className="mt-5">
        <span className="mb-2 block text-[13px] font-semibold text-[#171717]">Available tabs</span>
        <div className="flex flex-wrap gap-2">
          {MOBILE_TAB_OPTIONS.map((option) => {
            const index = selected.indexOf(option.key);
            const active = index >= 0;
            const disabled = !active && selected.length >= 5;
            return (
              <button
                key={option.key}
                type="button"
                disabled={disabled}
                onClick={() => toggle(option.key)}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border-2 px-4 text-[13px] font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${active ? "border-[#D946EF] bg-[#FDF4FF] text-[#A21CAF]" : "border-[#E5E5E5] bg-white text-[#525252] hover:border-[#D946EF]/50"}`}
              >
                <span aria-hidden="true">{option.icon}</span>
                <span>{option.label}</span>
                {active && <span className="grid h-5 w-5 place-items-center rounded-full bg-[#D946EF] text-[11px] text-white">{index + 1}</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        <span className="mb-2 block text-[13px] font-semibold text-[#171717]">Selected order ({selected.length}/5)</span>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {selected.map((key, index) => {
            const option = MOBILE_TAB_OPTIONS.find((o) => o.key === key);
            return (
              <div key={key} className="flex items-center justify-between gap-1 rounded-[12px] border border-[#EAEAEA] bg-[#FCFCFC] px-3 py-2 text-[13px] font-semibold text-[#171717]">
                <span className="truncate"><span aria-hidden="true">{option.icon} </span>{option.label}</span>
                <span className="flex shrink-0 items-center gap-0.5">
                  <button type="button" onClick={() => move(key, -1)} disabled={index === 0} aria-label={`Move ${option.label} left`} className="px-1 text-[#A21CAF] disabled:opacity-30">←</button>
                  <button type="button" onClick={() => move(key, 1)} disabled={index === selected.length - 1} aria-label={`Move ${option.label} right`} className="px-1 text-[#A21CAF] disabled:opacity-30">→</button>
                </span>
              </div>
            );
          })}
          {!selected.length && <p className="text-[13px] text-[#A3A3A3]">No tabs selected yet.</p>}
        </div>
      </div>

      <div className="mt-6">
        <span className="mb-2 block text-[13px] font-semibold text-[#171717]">Live preview</span>
        <div className="mx-auto flex max-w-md items-center justify-around rounded-[20px] border border-[#F5D0E6] bg-[#FFF8FB] px-2 py-2 shadow-[0_4px_16px_rgba(225,29,104,0.08)]">
          {(selected.length ? selected : DEFAULT_MOBILE_TABS).map((key) => {
            const option = MOBILE_TAB_OPTIONS.find((o) => o.key === key);
            return (
              <div key={key} className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-[12px] py-2 text-[11px] font-bold text-[#B91C52]">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[#FCE7F0] text-[16px]" aria-hidden="true">{option.icon}</span>
                <span className="truncate">{option.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <PillButton onClick={onSave} disabled={saving}>{saving ? "Saving..." : "Save mobile footer"}</PillButton>
        <PillButton variant="ghost" onClick={() => onChange(DEFAULT_MOBILE_TABS.join(","))}>Reset to default</PillButton>
      </div>
    </div>
  );
}

function PillButton({ children, onClick, variant = "primary", disabled = false, type = "button" }) {
  const base = "inline-flex items-center justify-center rounded-full px-7 py-3 text-[15px] font-bold transition duration-200 disabled:cursor-not-allowed disabled:opacity-40";
  const styles = {
    primary: "bg-[#D946EF] text-white hover:bg-[#C026D3] active:bg-[#A21CAF] shadow-[0_4px_14px_rgba(217,70,239,0.25)]",
    secondary: "border-2 border-[#D946EF] text-[#D946EF] bg-transparent hover:bg-[#FDF4FF]",
    ghost: "bg-transparent text-[#525252] hover:bg-[#F5F5F5]",
    danger: "bg-[#EF4444] text-white hover:bg-[#DC2626]",
    soft: "bg-[#FDF4FF] text-[#A21CAF] hover:bg-[#FAE8FF]",
  };
  return <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${styles[variant] || styles.primary}`} style={{ fontFamily: "Nunito, sans-serif" }}>{children}</button>;
}

function StatCard({ label, value, accent = "#D946EF" }) {
  return (
    <div className="rounded-[16px] border border-[#E5E5E5] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]">
      <div className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#737373]" style={{ fontFamily: "Nunito, sans-serif" }}>{label}</div>
      <div className="mt-2 text-[32px] font-extrabold" style={{ fontFamily: "Poppins, sans-serif", color: accent }}>{value}</div>
    </div>
  );
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("aungpyaesone.sohsoh@gmail.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [part, setPart] = useState("overview");
  const [settings, setSettings] = useState(null);
  const [pages, setPages] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [photoFilter, setPhotoFilter] = useState("all");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const p = sp.get("part");
    if (p && PARTS.some((x) => x.id === p)) {
      const frame = requestAnimationFrame(() => setPart(p));
      return () => cancelAnimationFrame(frame);
    }
    return undefined;
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("part", part);
    window.history.replaceState({}, "", url.toString());
  }, [part]);

  async function loadAll() {
    setLoading(true);
    try {
      const s = await fetch("/api/admin/settings", { cache: "no-store" });
      if (s.status === 401) { setAuthed(false); setLoading(false); return; }
      const sData = await s.json();
      const pData = await (await fetch("/api/admin/pages", { cache: "no-store" })).json();
      const phData = await (await fetch("/api/admin/photos", { cache: "no-store" })).json();
      setSettings(sData.settings || {});
      setPages(pData.pages || []);
      setPhotos(phData.photos || []);
      setCategories(phData.categories || []);
      setAuthed(true);
    } catch {
      setAuthed(false);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/admin/session", { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (data.ok) await loadAll();
        else setLoading(false);
      } catch {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  async function login(e) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) { setError(data.error || "Login failed"); return; }
    setPassword("");
    await loadAll();
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthed(false);
    setSettings(null);
  }

  function updateSetting(key, value) {
    setSettings((prev) => ({ ...(prev || {}), [key]: value }));
  }

  function flash(text, type = "success") {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => setMessage(""), 3500);
  }

  async function saveSettings(keys = null) {
    setSaving(true);
    const payload = keys ? Object.fromEntries(keys.map((k) => [k, settings?.[k] ?? ""])) : settings;
    const res = await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ settings: payload }) });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (data.ok) { if (data.settings) setSettings(data.settings); flash("Saved successfully."); }
    else flash(data.error || "Save failed.", "error");
  }

  async function savePages() {
    setSaving(true);
    const res = await fetch("/api/admin/pages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pages }) });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (data.ok) { setPages(data.pages || []); flash("Pages saved."); }
    else flash(data.error || "Save failed.", "error");
  }

  async function addPage() {
    const title = prompt("Page title", "New Page");
    if (!title) return;
    const slug = prompt("Page slug (e.g. my-page)", title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
    if (!slug) return;
    const res = await fetch("/api/admin/pages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "add", page: { title, slug, sort_order: pages.length } }) });
    const data = await res.json().catch(() => ({}));
    if (data.ok) setPages(data.pages || []);
    else flash(data.error || "Could not add page.", "error");
  }

  async function removePage(id) {
    if (!confirm("Delete this page?")) return;
    const res = await fetch("/api/admin/pages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "delete", id }) });
    const data = await res.json().catch(() => ({}));
    if (data.ok) setPages(data.pages || []);
  }

  function updatePageLocal(id, patch) {
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  function updatePhotoLocal(id, patch) {
    setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  async function savePhoto(photo) {
    setSaving(true);
    const res = await fetch("/api/admin/photos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "update", id: photo.id, fields: photo }) });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (data.ok) {
      setPhotos((prev) => prev.map((p) => (p.id === photo.id ? data.photo : p)));
      setCategories((prev) => Array.from(new Set([...prev, data.photo?.category].filter(Boolean))));
      flash("Photo updated.");
    } else flash(data.error || "Update failed.", "error");
  }

  async function deletePhotoById(id) {
    if (!confirm("Delete this photo entry?")) return;
    await fetch("/api/admin/photos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "delete", id }) });
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  }

  async function addPhoto() {
    const src = prompt("Photo src (example: /photo/013.jpg)");
    if (!src) return;
    const category = prompt("Category (e.g. memories, cute, special)", "memories") || "memories";
    const caption = prompt("Caption", "") || "";
    const res = await fetch("/api/admin/photos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "add", photo: { src, category, caption, visible: 1, sort_order: photos.length } }) });
    const data = await res.json().catch(() => ({}));
    if (data.ok) {
      setPhotos((prev) => [...prev, data.photo]);
      if (data.photo?.category && !categories.includes(data.photo.category)) setCategories((prev) => [...prev, data.photo.category]);
      flash("Photo added.");
    } else flash(data.error || "Could not add photo.", "error");
  }

  const filteredPhotos = photoFilter === "all" ? photos : photos.filter((p) => p.category === photoFilter);
  const visiblePageCount = pages.filter((p) => Number(p.visible) === 1).length;
  const visiblePhotoCount = photos.filter((p) => Number(p.visible) === 1).length;

  const currentPart = PARTS.find((p) => p.id === part) || PARTS[0];
  const currentFields = FIELD_GROUPS[part] || [];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center" style={{ fontFamily: "Nunito, sans-serif" }}>
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 rounded-full border-4 border-[#F5D0FE] border-t-[#D946EF] animate-spin" />
          <p className="text-[#525252] font-semibold">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] px-4 py-10" style={{ fontFamily: "Nunito, sans-serif" }}>
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D946EF] text-white text-xl shadow-[0_4px_14px_rgba(217,70,239,0.3)]">💜</div>
              <div>
                <div className="text-[22px] font-extrabold text-[#171717]" style={{ fontFamily: "Poppins, sans-serif" }}>Soh Soh</div>
                <div className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#A3A3A3]">Admin Dashboard</div>
              </div>
            </div>
            <Link href="/" className="rounded-full border-2 border-[#D946EF] px-5 py-2.5 text-[14px] font-bold text-[#D946EF] hover:bg-[#FDF4FF] transition">Back to site</Link>
          </div>

          <div className="grid gap-8 lg:grid-cols-2 items-stretch">
            <div className="rounded-[24px] bg-white border border-[#E5E5E5] p-8 md:p-10 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]">
              <span className="inline-flex rounded-full bg-[#FDF4FF] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#C026D3]">Secure access</span>
              <h1 className="mt-4 text-[40px] leading-[1.15] font-extrabold text-[#171717]" style={{ fontFamily: "Poppins, sans-serif" }}>Welcome back 💜</h1>
              <p className="mt-3 text-[18px] leading-[1.7] text-[#525252] max-w-md">Sign in to manage every part of your Soh Soh love page — texts, photos, pages, and design.</p>
              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="rounded-[16px] bg-[#FAFAFA] border border-[#F0F0F0] p-4">
                  <div className="text-2xl mb-2">🖼️</div>
                  <div className="font-bold text-[#171717]">Photos & pages</div>
                  <div className="text-sm text-[#737373]">Control what shows</div>
                </div>
                <div className="rounded-[16px] bg-[#FAFAFA] border border-[#F0F0F0] p-4">
                  <div className="text-2xl mb-2">🎨</div>
                  <div className="font-bold text-[#171717]">Theme & text</div>
                  <div className="text-sm text-[#737373]">Customize every part</div>
                </div>
              </div>
            </div>

            <form onSubmit={login} className="rounded-[24px] bg-white border border-[#E5E5E5] p-8 md:p-10 shadow-[0_10px_25px_rgba(0,0,0,0.08),0_6px_10px_rgba(0,0,0,0.05)]">
              <h2 className="text-[26px] font-bold text-[#171717]" style={{ fontFamily: "Poppins, sans-serif" }}>Admin login</h2>
              <p className="mt-2 text-[15px] text-[#737373]">Use your admin email and password.</p>
              <div className="mt-8 space-y-5">
                <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
                <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="Enter password" />
                {error && <div className="rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#B91C1C]">{error}</div>}
                <button type="submit" className="w-full rounded-full bg-[#D946EF] px-7 py-3.5 text-[15px] font-bold text-white shadow-[0_4px_14px_rgba(217,70,239,0.25)] hover:bg-[#C026D3] transition">Login to dashboard</button>
              </div>
              <p className="mt-6 text-[12px] text-[#A3A3A3]">Tip: you can open this page directly at <span className="font-semibold text-[#737373]">/admin</span></p>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const sectionTitle = (title, subtitle) => (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-2">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-[#FDF4FF] text-lg">{currentPart.icon}</span>
        <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#C026D3]">Customize part</span>
      </div>
      <h2 className="text-[32px] md:text-[40px] leading-[1.15] font-extrabold text-[#171717]" style={{ fontFamily: "Poppins, sans-serif" }}>{title}</h2>
      {subtitle && <p className="mt-2 text-[16px] leading-[1.7] text-[#525252] max-w-2xl">{subtitle}</p>}
    </div>
  );

  const renderSettingsFields = (keys, options = {}) => (
    <div className="rounded-[16px] border border-[#E5E5E5] bg-white p-5 md:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]">
      <div className="grid gap-5 md:grid-cols-2">
        {keys.map(([key, label]) => (
          <div key={key} className={options.wideKeys?.includes(key) ? "md:col-span-2" : ""}>
            <Field
              label={label}
              value={settings?.[key] || ""}
              onChange={(v) => updateSetting(key, v)}
              type={key.toLowerCase().includes("color") ? "text" : "text"}
              placeholder={key.toLowerCase().includes("color") ? "#D946EF" : ""}
            />
            {key.toLowerCase().includes("color") && (settings?.[key] || "") && (
              <div className="mt-2 flex items-center gap-2 text-xs text-[#737373]">
                <span className="inline-block h-5 w-5 rounded-full border border-[#E5E5E5]" style={{ backgroundColor: settings?.[key] }} />
                <span>Preview</span>
              </div>
            )}
          </div>
        ))}
      </div>
      {options.textarea && (
        <div className="mt-5">
          <Field label={options.textarea.label} value={settings?.[options.textarea.key] || ""} onChange={(v) => updateSetting(options.textarea.key, v)} multiline placeholder={options.textarea.placeholder || ""} />
        </div>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <PillButton onClick={() => saveSettings(options.saveKeys || keys.map(([k]) => k).concat(options.textarea ? [options.textarea.key] : []))} disabled={saving}>{saving ? "Saving..." : "Save changes"}</PillButton>
        <span className="text-[13px] text-[#737373]">Changes apply to the live page after save.</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#171717]" style={{ fontFamily: "Nunito, sans-serif" }}>
      <div className="border-b border-[#E5E5E5] bg-white/95 backdrop-blur sticky top-0 z-30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#D946EF] text-white shadow-[0_4px_14px_rgba(217,70,239,0.25)]">💜</div>
            <div className="min-w-0">
              <div className="truncate text-[20px] font-extrabold text-[#171717]" style={{ fontFamily: "Poppins, sans-serif" }}>Soh Soh Admin</div>
              <div className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#A3A3A3]">ShopVibe-style dashboard</div>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/" className="hidden sm:inline-flex rounded-full border-2 border-[#D946EF] px-5 py-2.5 text-[14px] font-bold text-[#D946EF] hover:bg-[#FDF4FF] transition">View site</Link>
            <button onClick={logout} className="rounded-full bg-[#171717] px-5 py-2.5 text-[14px] font-bold text-white hover:bg-[#404040] transition">Logout</button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
        {message && (
          <div className={`mb-5 rounded-[12px] border px-4 py-3 text-sm font-semibold ${messageType === "error" ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]" : "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"}`}>
            {message}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="rounded-[20px] border border-[#E5E5E5] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] h-fit lg:sticky lg:top-[92px]">
            <div className="px-2 pb-3 mb-2 border-b border-[#F0F0F0]">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#A3A3A3]">Dashboard parts</p>
              <p className="mt-1 text-sm text-[#737373]">Split by page / section</p>
            </div>
            <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2">
              {PARTS.map((p) => {
                const active = part === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setPart(p.id)}
                    className={`flex items-center gap-3 rounded-[12px] px-3 py-3 text-left transition ${active ? "bg-[#D946EF] text-white shadow-[0_4px_14px_rgba(217,70,239,0.25)]" : "text-[#525252] hover:bg-[#FAFAFA] hover:text-[#171717]"}`}
                  >
                    <span className={`flex h-8 w-8 items-center justify-center rounded-xl text-base ${active ? "bg-white/20" : "bg-[#F5F5F5]"}`}>{p.icon}</span>
                    <span className="text-[14px] font-semibold leading-tight">{p.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          <main className="min-w-0 space-y-6">
            {part === "overview" && (
              <div className="space-y-6">
                <div className="rounded-[24px] border border-[#E5E5E5] bg-white p-6 md:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden relative">
                  <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#FDF4FF]" />
                  <div className="absolute right-16 top-10 h-20 w-20 rounded-full bg-[#ECFEFF]" />
                  <div className="relative">
                    <span className="inline-flex rounded-full bg-[#FDF4FF] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-[#C026D3]">Soh Soh control center</span>
                    <h1 className="mt-4 text-[36px] md:text-[48px] leading-[1.1] font-extrabold text-[#171717]" style={{ fontFamily: "Poppins, sans-serif" }}>
                      Customize every part <span className="text-[#D946EF]">beautifully</span>
                    </h1>
                    <p className="mt-3 max-w-2xl text-[17px] leading-[1.7] text-[#525252]">
                      Pick a section from the left to edit its content, visibility, and design. Each page/part has its own controls.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <PillButton onClick={() => setPart("home")}>Edit Home</PillButton>
                      <PillButton variant="secondary" onClick={() => setPart("gallery")}>Manage Photos</PillButton>
                      <PillButton variant="ghost" onClick={() => setPart("pages")}>Page visibility</PillButton>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <StatCard label="Visible pages" value={visiblePageCount} accent="#D946EF" />
                  <StatCard label="Visible photos" value={visiblePhotoCount} accent="#22D3EE" />
                  <StatCard label="Total photos" value={photos.length} accent="#F59E0B" />
                  <StatCard label="Theme" value={(settings?.fontStyle || "romantic").toString()} accent="#A21CAF" />
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div className="rounded-[16px] border border-[#E5E5E5] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]">
                    <h3 className="text-[20px] font-bold text-[#171717]" style={{ fontFamily: "Poppins, sans-serif" }}>Page sections</h3>
                    <p className="mt-1 text-sm text-[#737373]">Quick access to each customizable part.</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {pages.map((p) => (
                        <button key={p.id} onClick={() => setPart(p.slug === "home" ? "home" : p.slug)} className={`rounded-full px-3 py-1.5 text-[13px] font-semibold border transition ${Number(p.visible) === 1 ? "bg-[#FDF4FF] text-[#A21CAF] border-[#F5D0FE]" : "bg-[#F5F5F5] text-[#737373] border-[#E5E5E5]"}`}>
                          {p.title} {Number(p.visible) === 1 ? "" : "(hidden)"}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-[16px] border border-[#E5E5E5] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]">
                    <h3 className="text-[20px] font-bold text-[#171717]" style={{ fontFamily: "Poppins, sans-serif" }}>Quick tips</h3>
                    <ul className="mt-3 space-y-2 text-[14px] text-[#525252]">
                      <li>• Use <span className="font-semibold text-[#171717]">Pages / Menu</span> to hide/show sections or rename menu labels.</li>
                      <li>• Use <span className="font-semibold text-[#171717]">Gallery</span> to add photos, set categories, and hide specific photos.</li>
                      <li>• Use <span className="font-semibold text-[#171717]">Theme / Design</span> to change colors and font style.</li>
                      <li>• Admin link is hidden from the public navbar (open <span className="font-semibold">/admin</span> manually).</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {["home","meter","reasons","memories","quotes","garden","dates","timeline","gallery"].includes(part) && (
              <div className="space-y-6">
                {sectionTitle(
                  part === "home" ? "Home / Hero" :
                  part === "gallery" ? "Gallery section" :
                  part === "meter" ? "Love Meter section" :
                  part === "reasons" ? "Reasons section" :
                  part === "memories" ? "Memories section" :
                  part === "quotes" ? "Quotes section" :
                  part === "garden" ? "Rose Garden section" :
                  part === "dates" ? "Special Dates section" :
                  "Our Story / Timeline",
                  "Edit the content shown on this part of the site. You can also control page visibility in Pages / Menu."
                )}

                {(() => {
                  const slug = part;
                  const page = pages.find((p) => p.slug === slug);
                  if (!page) return null;
                  return (
                    <div className="rounded-[16px] border border-[#E5E5E5] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]">
                      <div className="flex flex-col md:flex-row md:items-end gap-4">
                        <div className="flex-1">
                          <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#A3A3A3] mb-2">Page settings</p>
                          <div className="grid gap-4 sm:grid-cols-3">
                            <Field label="Menu title" value={page.title} onChange={(v) => updatePageLocal(page.id, { title: v })} />
                            <Field label="Order" type="number" value={String(page.sort_order ?? 0)} onChange={(v) => updatePageLocal(page.id, { sort_order: Number(v) })} />
                            <label className="block">
                              <span className="mb-1.5 block text-[13px] font-semibold text-[#171717]">Visibility</span>
                              <div className="h-[44px] flex items-center gap-3 rounded-[12px] border-[1.5px] border-[#D4D4D4] bg-white px-4">
                                <input type="checkbox" checked={!!Number(page.visible)} onChange={(e) => updatePageLocal(page.id, { visible: e.target.checked ? 1 : 0 })} className="h-4 w-4 accent-[#D946EF]" />
                                <span className="text-[14px] text-[#525252]">{Number(page.visible) ? "Visible on site" : "Hidden"}</span>
                              </div>
                            </label>
                          </div>
                        </div>
                        <PillButton variant="secondary" onClick={savePages} disabled={saving}>{saving ? "Saving..." : "Save page"}</PillButton>
                      </div>
                    </div>
                  );
                })()}

                {currentFields.length > 0 && renderSettingsFields(currentFields)}

                {part === "gallery" && (
                  <div className="rounded-[16px] border border-[#E5E5E5] bg-white p-5 md:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
                      <div>
                        <h3 className="text-[24px] font-bold text-[#171717]" style={{ fontFamily: "Poppins, sans-serif" }}>Photos</h3>
                        <p className="text-[14px] text-[#737373]">Add, hide, categorize, and reorder photos.</p>
                      </div>
                      <div className="flex flex-wrap gap-3 items-center">
                        <select value={photoFilter} onChange={(e) => setPhotoFilter(e.target.value)} className="h-[44px] rounded-[12px] border-[1.5px] border-[#D4D4D4] bg-white px-4 text-[14px] text-[#171717] outline-none focus:border-[#D946EF]">
                          <option value="all">All categories</option>
                          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <PillButton onClick={addPhoto}>+ Add photo</PillButton>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                      {filteredPhotos.map((p) => (
                        <div key={p.id} className="rounded-[16px] border border-[#E5E5E5] bg-white overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]">
                          <div className="aspect-[4/5] bg-[#F5F5F5] relative">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={p.src} alt={p.caption || "photo"} className="h-full w-full object-cover" />
                            <div className="absolute top-3 left-3">
                              <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.05em] ${Number(p.visible) ? "bg-[#DCFCE7] text-[#166534]" : "bg-[#FEE2E2] text-[#991B1B]"}`}>
                                {Number(p.visible) ? "Visible" : "Hidden"}
                              </span>
                            </div>
                          </div>
                          <div className="p-4 space-y-3">
                            <div className="text-[11px] text-[#A3A3A3] break-all font-mono">{p.src}</div>
                            <Field label="Caption" value={p.caption || ""} onChange={(v) => updatePhotoLocal(p.id, { caption: v })} />
                            <div className="grid grid-cols-2 gap-3">
                              <Field label="Category" value={p.category || ""} onChange={(v) => updatePhotoLocal(p.id, { category: v })} />
                              <Field label="Order" type="number" value={String(p.sort_order ?? 0)} onChange={(v) => updatePhotoLocal(p.id, { sort_order: Number(v) })} />
                            </div>
                            <div className="flex items-center justify-between gap-3 pt-1">
                              <label className="flex items-center gap-2 text-[14px] font-medium text-[#525252]">
                                <input type="checkbox" checked={!!Number(p.visible)} onChange={(e) => updatePhotoLocal(p.id, { visible: e.target.checked ? 1 : 0 })} className="h-4 w-4 accent-[#D946EF]" />
                                Show photo
                              </label>
                              <div className="flex gap-2">
                                <button onClick={() => savePhoto(p)} className="rounded-full bg-[#D946EF] px-4 py-2 text-[13px] font-bold text-white hover:bg-[#C026D3]">Save</button>
                                <button onClick={() => deletePhotoById(p.id)} className="rounded-full bg-[#FEE2E2] px-4 py-2 text-[13px] font-bold text-[#991B1B] hover:bg-[#FECACA]">Delete</button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    {filteredPhotos.length === 0 && <div className="rounded-[12px] border border-dashed border-[#D4D4D4] p-8 text-center text-[#737373]">No photos in this category.</div>}
                  </div>
                )}
              </div>
            )}

            {part === "letter" && (
              <div className="space-y-6">
                {sectionTitle("Love Letter section", "Customize the love letter title, greeting, body, and signature.")}
                {(() => {
                  const page = pages.find((p) => p.slug === "letter");
                  if (!page) return null;
                  return (
                    <div className="rounded-[16px] border border-[#E5E5E5] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]">
                      <div className="flex flex-col md:flex-row md:items-end gap-4">
                        <div className="flex-1 grid gap-4 sm:grid-cols-3">
                          <Field label="Menu title" value={page.title} onChange={(v) => updatePageLocal(page.id, { title: v })} />
                          <Field label="Order" type="number" value={String(page.sort_order ?? 0)} onChange={(v) => updatePageLocal(page.id, { sort_order: Number(v) })} />
                          <label className="block">
                            <span className="mb-1.5 block text-[13px] font-semibold text-[#171717]">Visibility</span>
                            <div className="h-[44px] flex items-center gap-3 rounded-[12px] border-[1.5px] border-[#D4D4D4] bg-white px-4">
                              <input type="checkbox" checked={!!Number(page.visible)} onChange={(e) => updatePageLocal(page.id, { visible: e.target.checked ? 1 : 0 })} className="h-4 w-4 accent-[#D946EF]" />
                              <span className="text-[14px] text-[#525252]">{Number(page.visible) ? "Visible on site" : "Hidden"}</span>
                            </div>
                          </label>
                        </div>
                        <PillButton variant="secondary" onClick={savePages} disabled={saving}>{saving ? "Saving..." : "Save page"}</PillButton>
                      </div>
                    </div>
                  );
                })()}
                {renderSettingsFields(FIELD_GROUPS.letter, { textarea: { key: "loveLetterBody", label: "Letter body (use a blank line for a new paragraph)", placeholder: "Write your love letter..." }, saveKeys: ["loveLetterTitle","loveLetterGreeting","loveLetterSign","loveLetterBody"] })}
              </div>
            )}

            {part === "mobile-footer" && (
              <div className="space-y-6">
                {sectionTitle("Mobile Footer", "Choose which shortcuts appear in the Android-style bottom navigation bar on phones and tablets.")}
                <MobileFooterPicker
                  value={settings?.mobileTabs}
                  onChange={(v) => updateSetting("mobileTabs", v)}
                  onSave={() => saveSettings(["mobileTabs"])}
                  saving={saving}
                />
              </div>
            )}

            {part === "theme" && (
              <div className="space-y-6">
                {sectionTitle("Theme / Design", "Control the global look and final/footer text. This affects the whole site.")}
                {renderSettingsFields(FIELD_GROUPS.theme, { textarea: { key: "finalText", label: "Final declaration text", placeholder: "Final message..." }, saveKeys: ["themeColor","bgColor","fontStyle","finalTitle","finalText","footerText","footerDates"] })}

                <div className="rounded-[16px] border border-[#E5E5E5] bg-white p-5 md:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]">
                  <h3 className="text-[24px] font-bold text-[#171717]" style={{ fontFamily: "Poppins, sans-serif" }}>Admin access</h3>
                  <p className="mt-1 text-[14px] text-[#737373]">Update the admin login email/passwords used by the dashboard.</p>
                  <div className="mt-5 grid gap-5 md:grid-cols-2">
                    <Field label="Admin email" value={settings?.adminEmail || ""} onChange={(v) => updateSetting("adminEmail", v)} />
                    <div className="hidden md:block" />
                    <Field label="Admin password 1" value={settings?.adminPassword || ""} onChange={(v) => updateSetting("adminPassword", v)} />
                    <Field label="Admin password 2" value={settings?.adminPassword2 || ""} onChange={(v) => updateSetting("adminPassword2", v)} />
                  </div>
                  <div className="mt-6">
                    <PillButton onClick={() => saveSettings(["adminEmail","adminPassword","adminPassword2"])} disabled={saving}>{saving ? "Saving..." : "Save admin access"}</PillButton>
                  </div>
                </div>
              </div>
            )}

            {part === "pages" && (
              <div className="space-y-6">
                {sectionTitle("Pages / Menu", "Show or hide sections, rename menu labels, reorder, or add new page entries.")}
                <div className="rounded-[16px] border border-[#E5E5E5] bg-white p-5 md:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                    <p className="text-[14px] text-[#737373]">These control the site navigation and which sections appear.</p>
                    <PillButton onClick={addPage}>+ Add page</PillButton>
                  </div>
                  <div className="space-y-3">
                    {pages.map((p) => (
                      <div key={p.id} className="grid grid-cols-1 md:grid-cols-[140px_minmax(0,1fr)_110px_140px_100px] gap-3 items-center rounded-[14px] border border-[#EAEAEA] bg-[#FCFCFC] p-4">
                        <div>
                          <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#A3A3A3]">Slug</div>
                          <div className="text-[14px] font-semibold text-[#525252]">{p.slug}</div>
                        </div>
                        <label className="block">
                          <span className="mb-1 block text-[12px] font-semibold text-[#737373]">Title</span>
                          <input value={p.title} onChange={(e) => updatePageLocal(p.id, { title: e.target.value })} className="h-[42px] w-full rounded-[10px] border-[1.5px] border-[#D4D4D4] bg-white px-3 text-[14px] outline-none focus:border-[#D946EF]" />
                        </label>
                        <label className="block">
                          <span className="mb-1 block text-[12px] font-semibold text-[#737373]">Order</span>
                          <input type="number" value={p.sort_order} onChange={(e) => updatePageLocal(p.id, { sort_order: Number(e.target.value) })} className="h-[42px] w-full rounded-[10px] border-[1.5px] border-[#D4D4D4] bg-white px-3 text-[14px] outline-none focus:border-[#D946EF]" />
                        </label>
                        <label className="flex items-center gap-2 text-[14px] font-medium text-[#525252] md:justify-center">
                          <input type="checkbox" checked={!!Number(p.visible)} onChange={(e) => updatePageLocal(p.id, { visible: e.target.checked ? 1 : 0 })} className="h-4 w-4 accent-[#D946EF]" />
                          Visible
                        </label>
                        <button onClick={() => removePage(p.id)} className="rounded-full bg-[#FEE2E2] px-4 py-2 text-[13px] font-bold text-[#991B1B] hover:bg-[#FECACA]">Delete</button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <PillButton onClick={savePages} disabled={saving}>{saving ? "Saving..." : "Save pages"}</PillButton>
                    <span className="text-[13px] text-[#737373]">Tip: hide a page to remove it from the site menu/section.</span>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
