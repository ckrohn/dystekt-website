"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";
import { SocialLinks } from "./SocialLinks";

const pages = [
  ["/", "Band"],
  ["/gigs", "Gigs"],
  ["/music", "Music"],
  ["/photos", "Media"],
  ["/instagram", "Posts"],
  ["/downloads", "Downloads"],
  ["/contact", "Contact"],
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <header className="site-header">
      <div className={menuOpen ? "bar open" : "bar"}>
        <Link className="brand" href="/" aria-label="Dystekt home" onClick={() => setMenuOpen(false)}>
          <img className="logo" src="/media/dystekt-logo.svg" alt="" width="2048" height="1365" />
        </Link>
        <button ref={menuButton} className="toggle" type="button" aria-expanded={menuOpen}
          aria-controls="primary-navigation" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? "Close" : "Menu"}
          <Icon name={menuOpen ? "x" : "menu"} />
        </button>
        <nav id="primary-navigation" aria-label="Primary navigation">
          {pages.map(([href, label]) => {
            const inSection = pathname.startsWith(href + "/") ||
              (href === "/photos" && ["/videos", "/posters"].includes(pathname));
            return (
              <Link key={href} onClick={() => setMenuOpen(false)}
                aria-current={pathname === href ? "page" : inSection ? "location" : undefined}
                href={href}>{label}</Link>
            );
          })}
        </nav>
        <SocialLinks />
      </div>
    </header>
  );
}
