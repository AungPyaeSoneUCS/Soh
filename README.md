<div align="center">

<img src="./public/heart-animation.svg" alt="Love heart animation" width="180" />

# Soh Soh 💕

### A little love page made with all my heart

For **Ei Wai Lwin Htet** (nickname: **Soh Soh**)  
Made by **Aung Pyae Sone**

<br/>

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0F172A?style=for-the-badge&logo=tailwindcss)
![PWA](https://img.shields.io/badge/PWA-Installable-8B5CF6?style=for-the-badge&logo=pwa&logoColor=white)
![Mobile](https://img.shields.io/badge/Mobile-Responsive-EC4899?style=for-the-badge)

</div>

---

## ✨ About

**Soh Soh** is a personal, romantic web page created as a sweet digital gift.  
It combines a beautiful purple love-themed design, photo memories, interactive animations, and a mobile-friendly PWA experience.

> *"Every heartbeat of mine whispers your name."* 💖

## 💜 Features

- 💖 **Personalized love page** for Soh Soh (Ei Wai Lwin Htet)
- 📸 **Photo gallery** using real memories/photos
- 💓 **Love Meter** interactive animation
- 🌹 **Virtual Rose Garden** (tap/click to plant roses)
- 💌 **Love letter** and sweet memory cards
- 💬 **Love quotes** carousel
- 📱 **Mobile responsive design** (mobile menu + touch-friendly layout)
- 📲 **PWA install support** (manifest, icons, service worker)
- ✨ Floating hearts, sparkles, and smooth animations

## 🎂 Special Dates

| Person | Name | Birthday |
|---|---|---|
| Her 💗 | Ei Wai Lwin Htet (**Soh Soh**) | 30 July 2002 |
| Me 💙 | Aung Pyae Sone | 13 October 2002 |

## 🛠️ Tech Stack

- **Next.js 16** (App Router)
- **React 19**
- **Tailwind CSS 4**
- **PWA** (Web Manifest + Service Worker)

## 🚀 Getting Started

### 1) Install dependencies

```bash
npm install
```

### 2) Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3) Build for production

```bash
npm run build
npm start
```

## 📲 Install as App (PWA)

- **Android / Chrome / Edge:** Open the site and tap the **Install App** button (or browser install prompt).
- **iPhone / iPad (Safari):** Tap **Share** → **Add to Home Screen**.

> Note: PWA install availability depends on browser support and HTTPS hosting.

## 📁 Project Structure

```text
app/
  page.js                    # Home route
  [slug]/page.js             # Fallback for section routes
  gallery/page.js            # Photo gallery
  meter/page.js              # Love meter
  reasons/page.js            # Reasons
  memories/page.js           # Memories
  quotes/page.js             # Quotes
  garden/page.js             # Database-backed rose garden
  letter/page.js             # Love letter
  dates/page.js              # Special dates
  timeline/page.js           # Our story
  gift-for-2026/page.js      # Passcode gift experience
  components/
    SiteNavbar.js            # Shared, grouped navigation
    SitePageClient.js        # Shared page shell
    sections/                # One component per main section
  api/garden/route.js        # Garden persistence API
  globals.css                # Shared theme and styles
  manifest.js                # PWA manifest
lib/
  db.js                      # SQLite / Supabase data layer
  site-page.js               # Shared section page loader
supabase/
  migration-5-garden.sql     # Garden persistence table
public/
  photo/                     # Photo gallery images
  icons/                     # PWA icons
  love.mp3                   # Gift page background audio
  sw.js                      # Versioned service worker
```

For Supabase deployments, set `SUPABASE_URL` and a server-only `SUPABASE_SECRET_KEY` or `SUPABASE_SERVICE_ROLE_KEY` in the hosting environment, then apply `supabase/migration-5-garden.sql` once to create the persistent rose garden table. Never expose a secret/service-role key through a `NEXT_PUBLIC_` variable. Local SQLite installs create the table automatically.

## 💌 Personal Note

This project was made with love for **Soh Soh**.  
Every section, color, and word is a small reminder of how special she is.

---

<div align="center">

Made with 💜 by **Aung Pyae Sone** for **Soh Soh**

</div>
