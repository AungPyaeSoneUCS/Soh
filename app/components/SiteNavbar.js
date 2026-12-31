"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const DEFAULT_PAGES = [
  { slug: "gallery", title: "Photos" },
  { slug: "meter", title: "Love Meter" },
  { slug: "reasons", title: "Reasons" },
  { slug: "memories", title: "Memories" },
  { slug: "quotes", title: "Quotes" },
  { slug: "garden", title: "Rose Garden" },
  { slug: "letter", title: "Love Letter" },
  { slug: "dates", title: "Special Dates" },
  { slug: "timeline", title: "Our Story" },
];

const NAV_GROUPS = [
  { label: "Explore", slugs: ["gallery", "meter", "reasons"] },
  { label: "Memories", slugs: ["memories", "quotes", "garden"] },
  { label: "Love notes", slugs: ["letter", "dates", "timeline"] },
];

export default function SiteNavbar({ siteName = "Soh Soh", pages = [] }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const availablePages = (pages.length ? pages : DEFAULT_PAGES).filter((page) => page.slug !== "home" && Number(page.visible ?? 1) === 1);
  const pageBySlug = new Map(availablePages.map((page) => [page.slug, page]));
  const hrefFor = (slug) => slug === "home" ? "/" : `/${slug}`;
  const groups = NAV_GROUPS.map((group) => ({
    ...group,
    pages: group.slugs.map((slug) => pageBySlug.get(slug)).filter(Boolean),
  })).filter((group) => group.pages.length);

  const renderGroup = (group, mobile = false) => (
    <details className={mobile ? "soh-nav-group soh-mobile-group" : "soh-nav-group"} key={group.label}>
      <summary>{group.label}<span aria-hidden="true">⌄</span></summary>
      <div className="soh-nav-dropdown">
        {group.pages.map((page) => (
          <Link
            href={hrefFor(page.slug)}
            key={page.slug}
            onClick={() => setMenuOpen(false)}
            aria-current={pathname === hrefFor(page.slug) ? "page" : undefined}
          >
            {page.title}
          </Link>
        ))}
      </div>
    </details>
  );

  return (
    <nav className="soh-nav fixed inset-x-0 top-0 z-50 border-b backdrop-blur-xl" aria-label="Main navigation">
      <div className="soh-nav-inner mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="soh-brand font-dancing" aria-label={`${siteName} home`}>💕 {siteName}</Link>

        <div className="soh-nav-desktop hidden xl:flex" aria-label="Browse sections">
          {groups.map((group) => renderGroup(group))}
          <details className="soh-nav-group soh-gift-menu">
            <summary>🎁 Gift<span aria-hidden="true">⌄</span></summary>
            <div className="soh-nav-dropdown">
              <Link href="/gift-for-2026" aria-current={pathname === "/gift-for-2026" ? "page" : undefined}>Gift for 2026</Link>
              <Link href="/new-year-2027" aria-current={pathname === "/new-year-2027" ? "page" : undefined}>🎆 New Year 2027</Link>
              <Link href="/flores-2027" aria-current={pathname === "/flores-2027" ? "page" : undefined}>🌸 2027 Flower Gift</Link>
              <Link href="/new-year-2027-soh-soh" aria-current={pathname === "/new-year-2027-soh-soh" ? "page" : undefined}>✨ 2027 Love Galaxy</Link>
            </div>
          </details>
        </div>

        <button
          type="button"
          className="soh-menu-button xl:hidden"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
        </button>
      </div>

      {menuOpen && (
        <div className="soh-nav-mobile xl:hidden">
          <Link className="soh-mobile-home" href="/" onClick={() => setMenuOpen(false)}>Home</Link>
          <div className="soh-mobile-groups">{groups.map((group) => renderGroup(group, true))}</div>
          <div className="mt-2 grid gap-2">
            <Link className="soh-mobile-gift" href="/gift-for-2026" onClick={() => setMenuOpen(false)}>🎁 Gift for 2026</Link>
            <Link className="soh-mobile-gift" href="/new-year-2027" onClick={() => setMenuOpen(false)}>🎆 New Year 2027</Link>
            <Link className="soh-mobile-gift" href="/flores-2027" onClick={() => setMenuOpen(false)}>🌸 2027 Flower Gift</Link>
            <Link className="soh-mobile-gift" href="/new-year-2027-soh-soh" onClick={() => setMenuOpen(false)}>✨ 2027 Love Galaxy</Link>
          </div>
        </div>
      )}
    </nav>
  );
}
