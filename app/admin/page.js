"use client";

import { useEffect, useState } from "react";

const TABS = ["Settings", "Pages", "Photos"];

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("aungpyaesone.sohsoh@gmail.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [tab, setTab] = useState("Settings");
  const [settings, setSettings] = useState(null);
  const [pages, setPages] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [photoFilter, setPhotoFilter] = useState("all");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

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

  useEffect(() => { loadAll(); }, []);

  async function login(e) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const data = await res.json();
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
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  async function saveSettings() {
    setSaving(true); setMessage("");
    const res = await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ settings }) });
    const data = await res.json();
    setSaving(false);
    setMessage(data.ok ? "Settings saved." : "Save failed.");
  }

  async function savePages() {
    setSaving(true); setMessage("");
    const res = await fetch("/api/admin/pages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pages }) });
    const data = await res.json();
    setSaving(false);
    if (data.ok) setPages(data.pages);
    setMessage(data.ok ? "Pages saved." : "Save failed.");
  }

  async function addPage() {
    const title = prompt("Page title", "New Page");
    if (!title) return;
    const slug = prompt("Page slug (e.g. my-page)", title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
    if (!slug) return;
    const res = await fetch("/api/admin/pages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "add", page: { title, slug, sort_order: pages.length } }) });
    const data = await res.json();
    if (data.ok) setPages(data.pages);
  }

  async function removePage(id) {
    if (!confirm("Delete this page?")) return;
    const res = await fetch("/api/admin/pages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "delete", id }) });
    const data = await res.json();
    if (data.ok) setPages(data.pages);
  }

  function updatePageLocal(id, patch) {
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  function updatePhotoLocal(id, patch) {
    setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  async function savePhoto(photo) {
    setSaving(true); setMessage("");
    const res = await fetch("/api/admin/photos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "update", id: photo.id, fields: photo }) });
    const data = await res.json();
    setSaving(false);
    if (data.ok) {
      setPhotos((prev) => prev.map((p) => (p.id === photo.id ? data.photo : p)));
      setMessage("Photo updated.");
    } else setMessage("Update failed.");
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
    const data = await res.json();
    if (data.ok) {
      setPhotos((prev) => [...prev, data.photo]);
      if (!categories.includes(data.photo.category)) setCategories((prev) => [...prev, data.photo.category]);
    }
  }

  const filteredPhotos = photoFilter === "all" ? photos : photos.filter((p) => p.category === photoFilter);

  if (loading) return <div className="min-h-screen bg-[#140b24] text-white flex items-center justify-center">Loading...</div>;

  if (!authed) {
    return (
      <div className="min-h-screen bg-[#140b24] text-white flex items-center justify-center px-4">
        <form onSubmit={login} className="w-full max-w-md bg-white/8 border border-white/15 rounded-2xl p-6 space-y-4">
          <h1 className="text-3xl font-bold">Admin Login</h1>
          <p className="text-white/70 text-sm">Login to manage the Soh Soh site.</p>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 outline-none" placeholder="Admin email" />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 outline-none" placeholder="Password" />
          {error && <p className="text-red-300 text-sm">{error}</p>}
          <button className="w-full rounded-xl bg-purple-600 hover:bg-purple-500 px-4 py-3 font-semibold">Login</button>
          <a href="/" className="block text-center text-white/70 text-sm underline">Back to site</a>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#140b24] text-white px-4 py-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold">Soh Soh Admin Panel</h1>
            <p className="text-white/70 text-sm">Manage texts, pages, photos, theme and settings.</p>
          </div>
          <div className="flex gap-2">
            <a href="/" className="rounded-xl bg-white/10 border border-white/15 px-4 py-2">View Site</a>
            <button onClick={logout} className="rounded-xl bg-pink-600/80 px-4 py-2">Logout</button>
          </div>
        </div>

        <div className="flex gap-2 mb-6 flex-wrap">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`rounded-xl px-4 py-2 border ${tab === t ? "bg-purple-600 border-purple-400" : "bg-white/5 border-white/15"}`}>{t}</button>
          ))}
        </div>

        {message && <div className="mb-4 rounded-xl bg-white/10 border border-white/15 px-4 py-3 text-sm">{message}</div>}

        {tab === "Settings" && settings && (
          <div className="bg-white/6 border border-white/15 rounded-2xl p-4 md:p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                ["siteName","Site Name"],["heroTitle","Hero Title"],["heroSubtitle","Hero Subtitle"],["heroTyping","Hero Typing Text"],
                ["heroNameLine","Real Name Line"],["heroNickname","Nickname Line"],["finalTitle","Final Title"],["loveLetterTitle","Letter Title"],
                ["loveLetterGreeting","Letter Greeting"],["loveLetterSign","Letter Signature"],["footerText","Footer Text"],["footerDates","Footer Dates"],
                ["themeColor","Theme Color"],["bgColor","Background Color"],["fontStyle","Font Style (romantic/modern)"],
                ["adminEmail","Admin Email"],["adminPassword","Admin Password 1"],["adminPassword2","Admin Password 2"]
              ].map(([key,label]) => (
                <label key={key} className="block">
                  <span className="text-sm text-white/80 mb-1 block">{label}</span>
                  <input value={settings[key] || ""} onChange={(e) => updateSetting(key, e.target.value)} className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 outline-none" />
                </label>
              ))}
            </div>
            <label className="block">
              <span className="text-sm text-white/80 mb-1 block">Final Text</span>
              <textarea value={settings.finalText || ""} onChange={(e) => updateSetting("finalText", e.target.value)} rows={3} className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 outline-none" />
            </label>
            <label className="block">
              <span className="text-sm text-white/80 mb-1 block">Love Letter Body (use blank line for new paragraph)</span>
              <textarea value={settings.loveLetterBody || ""} onChange={(e) => updateSetting("loveLetterBody", e.target.value)} rows={8} className="w-full rounded-xl bg-white/10 border border-white/20 px-4 py-3 outline-none" />
            </label>
            <button onClick={saveSettings} disabled={saving} className="rounded-xl bg-purple-600 hover:bg-purple-500 px-5 py-3 font-semibold disabled:opacity-60">{saving ? "Saving..." : "Save Settings"}</button>
          </div>
        )}

        {tab === "Pages" && (
          <div className="bg-white/6 border border-white/15 rounded-2xl p-4 md:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <p className="text-white/70 text-sm">Show/hide pages (sections), rename titles, change order, add or delete pages.</p>
              <button onClick={addPage} className="rounded-xl bg-green-600/80 px-4 py-2 font-semibold">+ Add Page</button>
            </div>
            <div className="space-y-3">
              {pages.map((p) => (
                <div key={p.id} className="grid grid-cols-1 md:grid-cols-[120px_1fr_100px_100px_90px] gap-3 items-center bg-white/5 rounded-xl p-3 border border-white/10">
                  <div className="text-sm text-white/60">slug: {p.slug}</div>
                  <input value={p.title} onChange={(e) => updatePageLocal(p.id, { title: e.target.value })} className="rounded-lg bg-white/10 border border-white/20 px-3 py-2 outline-none" />
                  <input type="number" value={p.sort_order} onChange={(e) => updatePageLocal(p.id, { sort_order: Number(e.target.value) })} className="rounded-lg bg-white/10 border border-white/20 px-3 py-2 outline-none" />
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={!!p.visible} onChange={(e) => updatePageLocal(p.id, { visible: e.target.checked ? 1 : 0 })} />
                    Visible
                  </label>
                  <button onClick={() => removePage(p.id)} className="rounded-lg bg-red-600/70 px-3 py-2 text-sm">Delete</button>
                </div>
              ))}
            </div>
            <button onClick={savePages} disabled={saving} className="rounded-xl bg-purple-600 hover:bg-purple-500 px-5 py-3 font-semibold disabled:opacity-60">{saving ? "Saving..." : "Save Pages"}</button>
          </div>
        )}

        {tab === "Photos" && (
          <div className="bg-white/6 border border-white/15 rounded-2xl p-4 md:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
              <div className="flex gap-2 items-center flex-wrap">
                <span className="text-sm text-white/70">Filter category:</span>
                <select value={photoFilter} onChange={(e) => setPhotoFilter(e.target.value)} className="rounded-lg bg-white/10 border border-white/20 px-3 py-2 outline-none">
                  <option value="all">all</option>
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <button onClick={addPhoto} className="rounded-xl bg-green-600/80 px-4 py-2 font-semibold">+ Add Photo</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredPhotos.map((p) => (
                <div key={p.id} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                  <div className="aspect-[4/5] bg-black/20">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.src} alt={p.caption || "photo"} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-3 space-y-2">
                    <div className="text-xs text-white/50 break-all">{p.src}</div>
                    <input value={p.caption || ""} onChange={(e) => updatePhotoLocal(p.id, { caption: e.target.value })} className="w-full rounded-lg bg-white/10 border border-white/20 px-3 py-2 outline-none text-sm" placeholder="Caption" />
                    <div className="grid grid-cols-2 gap-2">
                      <input value={p.category || ""} onChange={(e) => updatePhotoLocal(p.id, { category: e.target.value })} className="rounded-lg bg-white/10 border border-white/20 px-3 py-2 outline-none text-sm" placeholder="Category" />
                      <input type="number" value={p.sort_order ?? 0} onChange={(e) => updatePhotoLocal(p.id, { sort_order: Number(e.target.value) })} className="rounded-lg bg-white/10 border border-white/20 px-3 py-2 outline-none text-sm" placeholder="Order" />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={!!p.visible} onChange={(e) => updatePhotoLocal(p.id, { visible: e.target.checked ? 1 : 0 })} />
                        Visible
                      </label>
                      <div className="flex gap-2">
                        <button onClick={() => savePhoto(p)} className="rounded-lg bg-purple-600 px-3 py-1.5 text-sm">Save</button>
                        <button onClick={() => deletePhotoById(p.id)} className="rounded-lg bg-red-600/70 px-3 py-1.5 text-sm">Delete</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
