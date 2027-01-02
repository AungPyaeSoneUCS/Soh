"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BookHeart,
  CalendarHeart,
  Clock3,
  Download,
  Flower2,
  Gift,
  Heart,
  Home,
  Image as ImageIcon,
  Menu,
  MessageCircleHeart,
  MoreHorizontal,
  Quote,
  Sparkles,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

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
  { label: "Our Moments", slugs: ["memories", "quotes", "garden"] },
  { label: "Love notes", slugs: ["letter", "dates", "timeline"] },
];

const GIFT_LINKS = [
  { href: "/gift-for-2026", label: "Gift for 2026", short: "2026 Gift", icon: Gift },
  { href: "/new-year-2027", label: "🎆 New Year 2027", short: "2027", icon: Sparkles },
  { href: "/flores-2027", label: "🌸 2027 Flower Gift", short: "Flowers", icon: Flower2 },
  { href: "/new-year-2027-soh-soh", label: "✨ 2027 Love Galaxy", short: "Galaxy", icon: Heart },
  { href: "/open-when-you-miss-me-soh-soh", label: "💌 Open When You Miss Me", short: "Miss Me", icon: MessageCircleHeart },
];

const DEFAULT_MOBILE_TABS = ["home", "gallery", "memories", "gift", "more"];

const TAB_ITEMS = {
  home: { label: "Home", href: "/", icon: Home },
  gallery: { label: "Photos", href: "/gallery", icon: ImageIcon },
  meter: { label: "Meter", href: "/meter", icon: Heart },
  reasons: { label: "Reasons", href: "/reasons", icon: BookHeart },
  memories: { label: "Memories", href: "/memories", icon: Sparkles },
  quotes: { label: "Quotes", href: "/quotes", icon: Quote },
  garden: { label: "Garden", href: "/garden", icon: Flower2 },
  letter: { label: "Letter", href: "/letter", icon: MessageCircleHeart },
  dates: { label: "Dates", href: "/dates", icon: CalendarHeart },
  timeline: { label: "Story", href: "/timeline", icon: Clock3 },
  gift: { label: "Gifts", href: "/gift-for-2026", icon: Gift },
  more: { label: "More", href: null, icon: MoreHorizontal },
};

function isActive(pathname, href) {
  if (!href) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function SiteNavbar({ siteName = "Soh Soh", pages = [], mobileTabs = null, installPrompt = null, onInstall = null }) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const navRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState(null);
  const [giftSheetOpen, setGiftSheetOpen] = useState(false);
  const availablePages = (pages.length ? pages : DEFAULT_PAGES).filter((page) => page.slug !== "home" && Number(page.visible ?? 1) === 1);
  const pageBySlug = new Map(availablePages.map((page) => [page.slug, page]));
  const hrefFor = (slug) => slug === "home" ? "/" : `/${slug}`;
  const groups = NAV_GROUPS.map((group) => ({
    ...group,
    pages: group.slugs.map((slug) => pageBySlug.get(slug)).filter(Boolean),
  })).filter((group) => group.pages.length);

  const bottomTabs = useMemo(() => {
    const raw = typeof mobileTabs === "string"
      ? mobileTabs.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean)
      : Array.isArray(mobileTabs) ? mobileTabs : DEFAULT_MOBILE_TABS;
    const keys = raw.filter((key) => TAB_ITEMS[key]).slice(0, 5);
    return keys.length ? keys : DEFAULT_MOBILE_TABS;
  }, [mobileTabs]);

  const closeAll = useCallback(() => {
    setMenuOpen(false);
    setOpenGroup(null);
    setGiftSheetOpen(false);
  }, []);

  const prevPath = useRef(pathname);
  useEffect(() => {
    if (prevPath.current !== pathname) {
      prevPath.current = pathname;
      closeAll();
    }
  }, [pathname, closeAll]);

  useEffect(() => {
    if (!menuOpen && !openGroup && !giftSheetOpen) return undefined;
    const handlePointerDown = (event) => {
      if (!navRef.current?.contains(event.target)) closeAll();
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeAll();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen, openGroup, giftSheetOpen, closeAll]);

  useEffect(() => {
    if (!menuOpen && !giftSheetOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [menuOpen, giftSheetOpen]);

  const groupKey = (group, mobile) => `${mobile ? "mobile" : "desktop"}:${group.label}`;
  const handleToggle = (key, isOpen) => {
    setOpenGroup(isOpen ? key : openGroup === key ? null : openGroup);
  };

  const renderGroup = (group) => {
    const key = groupKey(group, false);
    const isOpen = openGroup === key;
    return (
      <details
        className="soh-nav-group"
        key={key}
        open={isOpen}
        onToggle={(event) => handleToggle(key, event.currentTarget.open)}
      >
        <summary aria-expanded={isOpen}>{group.label}</summary>
        <div className="soh-nav-dropdown">
          {group.pages.map((page) => (
            <Link
              href={hrefFor(page.slug)}
              key={page.slug}
              onClick={closeAll}
              aria-current={pathname === hrefFor(page.slug) ? "page" : undefined}
            >
              {page.title}
            </Link>
          ))}
        </div>
      </details>
    );
  };

  const handleTab = (key, event) => {
    if (key === "more") {
      event.preventDefault();
      setMenuOpen((open) => !open);
      setGiftSheetOpen(false);
      return;
    }
    if (key === "gift") {
      event.preventDefault();
      setGiftSheetOpen((open) => !open);
      setMenuOpen(false);
      return;
    }
    closeAll();
  };

  return (
    <div ref={navRef} className="soh-nav-root">
      <nav className="soh-nav fixed inset-x-0 top-0 z-50 border-b backdrop-blur-xl" aria-label="Main navigation">
      <div className="soh-nav-inner mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="soh-brand font-dancing" aria-label={`${siteName} home`} onClick={closeAll}>💕 {siteName}</Link>

        <div className="soh-nav-desktop hidden xl:flex" aria-label="Browse sections">
          {groups.map((group) => renderGroup(group))}
          <details
            className="soh-nav-group soh-gift-menu"
            open={openGroup === "desktop:gift"}
            onToggle={(event) => handleToggle("desktop:gift", event.currentTarget.open)}
          >
            <summary aria-expanded={openGroup === "desktop:gift"}>🎁 Gift</summary>
            <div className="soh-nav-dropdown soh-nav-dropdown-right">
              {GIFT_LINKS.map((link) => (
                <Link key={link.href} href={link.href} onClick={closeAll} aria-current={pathname === link.href ? "page" : undefined}>
                  {link.label}
                </Link>
              ))}
            </div>
          </details>
        </div>

        <button
          type="button"
          className="soh-menu-button xl:hidden"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          onClick={() => {
            if (menuOpen) closeAll();
            else {
              setOpenGroup(null);
              setGiftSheetOpen(false);
              setMenuOpen(true);
            }
          }}
        >
          <Menu size={21} strokeWidth={2.2} aria-hidden="true" />
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="soh-nav-mobile xl:hidden"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <Link className="soh-mobile-home" href="/" onClick={closeAll}>
              <Home size={18} aria-hidden="true" /> Home
            </Link>
            <div className="soh-mobile-groups">
              {groups.map((group) => {
                const key = groupKey(group, true);
                const isOpen = openGroup === key;
                return (
                  <details
                    className="soh-nav-group soh-mobile-group"
                    key={key}
                    open={isOpen}
                    onToggle={(event) => handleToggle(key, event.currentTarget.open)}
                  >
                    <summary aria-expanded={isOpen}>
                      <span>{group.label}</span>
                      <span className="soh-mobile-group-count">{group.pages.length}</span>
                    </summary>
                    <div className="soh-nav-dropdown">
                      {group.pages.map((page) => (
                        <Link href={hrefFor(page.slug)} key={page.slug} onClick={closeAll} aria-current={pathname === hrefFor(page.slug) ? "page" : undefined}>
                          {page.title}
                        </Link>
                      ))}
                    </div>
                  </details>
                );
              })}
            </div>
            <div className="soh-mobile-divider" aria-hidden="true" />
            <p className="soh-mobile-section-label">🎁 Gift</p>
            <div className="grid gap-2">
              {GIFT_LINKS.map((link) => (
                <Link className="soh-mobile-gift" key={link.href} href={link.href} onClick={closeAll} aria-current={pathname === link.href ? "page" : undefined}>
                  {link.label}
                </Link>
              ))}
            </div>
            {installPrompt && (
              <button type="button" className="soh-mobile-install" onClick={() => { closeAll(); onInstall?.(); }}>
                <Download size={17} aria-hidden="true" /> Install Soh Soh App
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      </nav>

      <nav className="soh-bottom-bar xl:hidden" aria-label="Quick navigation">
        <div className="soh-bottom-inner">
          {bottomTabs.map((key) => {
            const item = TAB_ITEMS[key];
            const Icon = item.icon;
            const active = key === "more"
              ? menuOpen
              : key === "gift"
                ? giftSheetOpen || GIFT_LINKS.some((link) => isActive(pathname, link.href))
                : isActive(pathname, item.href);
            return (
              <Link
                key={key}
                href={item.href || "#more"}
                onClick={(event) => handleTab(key, event)}
                className={`soh-bottom-tab${active ? " is-active" : ""}`}
                aria-current={item.href && active ? "page" : undefined}
                aria-label={item.label}
              >
                {active && (
                  <motion.span
                    layoutId="soh-bottom-pill"
                    className="soh-bottom-pill"
                    transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon size={20} strokeWidth={active ? 2.4 : 2} className="soh-bottom-icon" aria-hidden="true" />
                <span className="soh-bottom-label">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <AnimatePresence>
        {(giftSheetOpen || menuOpen) && (
          <motion.button
            type="button"
            className="soh-sheet-backdrop xl:hidden"
            aria-label="Close menu"
            onClick={closeAll}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {giftSheetOpen && (
          <motion.div
            className="soh-gift-sheet xl:hidden"
            role="dialog"
            aria-label="Gifts and shortcuts"
            initial={reduceMotion ? { opacity: 0 } : { y: "100%" }}
            animate={reduceMotion ? { opacity: 1 } : { y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { y: "100%" }}
            transition={reduceMotion ? { duration: 0.15 } : { type: "spring", stiffness: 340, damping: 32 }}
          >
            <div className="mx-auto max-w-lg px-5 pt-3 pb-6 soh-sheet-safe">
              <div className="soh-sheet-handle" aria-hidden="true" />
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="soh-sheet-title">Gifts for Soh Soh</h3>
                  <p className="soh-sheet-subtitle">Pick a little surprise 💕</p>
                </div>
                <button type="button" onClick={closeAll} className="soh-sheet-close" aria-label="Close gifts">
                  <X size={19} aria-hidden="true" />
                </button>
              </div>
              <div className="grid gap-2">
                {GIFT_LINKS.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link key={link.href} href={link.href} onClick={closeAll} className="soh-sheet-item" aria-current={pathname === link.href ? "page" : undefined}>
                      <span className="soh-sheet-icon"><Icon size={19} aria-hidden="true" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold">{link.label}</span>
                        <span className="block text-xs opacity-70">Tap to open</span>
                      </span>
                    </Link>
                  );
                })}
              </div>
              <button
                type="button"
                className="soh-sheet-menu-btn"
                onClick={() => { setGiftSheetOpen(false); setMenuOpen(true); }}
              >
                <Menu size={17} aria-hidden="true" /> Browse all sections
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

