"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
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
  const menu = useRef<HTMLDialogElement>(null);
  const nav = useRef<HTMLElement>(null);
  const current = pages.find(([href]) => pathname === href || pathname.startsWith(href + "/") ||
    (href === "/photos" && ["/videos", "/posters"].includes(pathname)));

  // Keep the underline in the shared layout so it can move between pages.
  useLayoutEffect(() => {
    const links = nav.current!;
    const dialog = menu.current!;
    dialog.close();
    const update = () => {
      if (links.offsetWidth) dialog.close();
      const active = links.querySelector<HTMLElement>("[aria-current]");
      links.style.setProperty("--left", (active?.offsetLeft ?? 0) + "px");
      links.style.setProperty("--width", (active?.offsetWidth ?? 0) + "px");
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(links);
    return () => observer.disconnect();
  }, [pathname]);

  const links = pages.map(([href, label]) => (
    <Link key={href} href={href} onClick={() => menu.current?.close()}
      aria-current={pathname === href ? "page" : href === current?.[0] ? "location" : undefined}>
      {label}
    </Link>
  ));

  return (
    <header className="site-header">
      <div className="bar">
        <Link className="brand" href="/" aria-label="Dystekt home">
          <img className="logo" src="/media/dystekt-logo.svg" alt="" width="2048" height="1365" />
        </Link>
        {current && <span className="mobile-section" aria-hidden="true">{current[1]}</span>}
        <button className="toggle" type="button" aria-haspopup="dialog"
          aria-controls="mobile-menu" onClick={() => menu.current?.showModal()}>
          Menu <Icon name="menu" />
        </button>
        <nav ref={nav} aria-label="Primary navigation">{links}</nav>
        <SocialLinks />
      </div>
      <dialog ref={menu} className="mobile-menu" id="mobile-menu" aria-label="Menu">
        <div className="wrap">
          <button type="button" className="toggle" onClick={() => menu.current?.close()}>
            Close <Icon name="x" />
          </button>
          <nav aria-label="Primary navigation">{links}</nav>
          <SocialLinks />
        </div>
      </dialog>
    </header>
  );
}
