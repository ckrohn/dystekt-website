"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { members, widths } from "../../data/lineup.json";
import { Icon } from "./Icon";
import { SocialIcon } from "./SocialLinks";
import styles from "./Lineup.module.css";

type Member = (typeof members)[number];

function Profile({ member: { name, handle } }: { member: Member }) {
  if (!handle) return null;
  return (
    <a className={styles.profile} href={`https://www.instagram.com/${handle}`}
      target="_blank" rel="noopener noreferrer" aria-label={`${name} on Instagram (opens in a new tab)`}>
      <SocialIcon name="instagram" />
      <span>@{handle}</span>
    </a>
  );
}

function Photo({ member, full = false }: { member: Member; full?: boolean }) {
  const src = `/media/${member.photo}`;
  const variants = widths.map(width => `${src}-${width}.webp ${width}w`);
  // The strip crops a 4:3 photo to fill the tile, so its height determines the source width.
  const stripSizes = "(max-width: 940px) clamp(300px, 85.33vw, 687px), clamp(480px, 42.67vw, 1120px)";
  return (
    <img src={`${src}.webp`} srcSet={[...variants, `${src}.webp 2160w`].join(", ")}
      sizes={full ? "min(100vw, 133dvh, 1500px)" : stripSizes}
      style={{ objectPosition: full ? "center" : member.position }}
      width={2160} height={1620} loading={full ? "eager" : "lazy"} alt={member.alt} />
  );
}

export function Lineup() {
  const viewer = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const current = index === null ? null : members[index];
  const change = useCallback((step: number) => {
    // The focused profile link may disappear when the next member has no handle.
    if (document.activeElement instanceof HTMLAnchorElement) closeButton.current?.focus();
    setIndex(i => i === null ? null : (i + step + members.length) % members.length);
  }, []);

  useEffect(() => {
    const dialog = viewer.current;
    if (!dialog) return;

    let start: Touch | null = null;
    function begin(event: TouchEvent) {
      start = event.target instanceof HTMLImageElement && event.touches.length === 1
        ? event.touches[0] : null;
    }
    function swipe(event: TouchEvent) {
      if (!start) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - start.clientX;
      const dy = end.clientY - start.clientY;
      if (Math.abs(dx) <= 1.5 * Math.abs(dy)) return;
      if (event.type === "touchmove") {
        // Avoid a browser fling eating the next tap. Leave vertical scroll and pinch zoom alone.
        if (Math.abs(dx) > 10 && event.cancelable) event.preventDefault();
      } else if (Math.abs(dx) > 45) {
        change(dx < 0 ? 1 : -1);
      }
    }

    dialog.addEventListener("touchstart", begin, { passive: true });
    dialog.addEventListener("touchmove", swipe, { passive: false });
    dialog.addEventListener("touchend", swipe);
    return () => {
      dialog.removeEventListener("touchstart", begin);
      dialog.removeEventListener("touchmove", swipe);
      dialog.removeEventListener("touchend", swipe);
    };
  }, [change]);

  return (
    <section id="line-up" aria-labelledby="members-title">
      <div className={`wrap ${styles.heading}`}>
        <h2 id="members-title">Line-up</h2>
        <p><b>Bass</b> TBA</p>
      </div>
      <ul className={styles.strip}>
        {members.map((member, i) => (
          <li key={member.name}>
            <h3>
              <button type="button" className={styles.shot} aria-haspopup="dialog"
                aria-label={`View ${member.name} on ${member.role.toLowerCase()}`}
                onClick={() => {
                  setIndex(i);
                  viewer.current?.showModal();
                }}>
                <Photo member={member} />
                <span className={styles.label}>
                  <span className={styles.name}>{member.name}</span>
                  <span className={styles.role}>{member.role}</span>
                </span>
              </button>
            </h3>
            <Profile member={member} />
          </li>
        ))}
      </ul>
      <dialog className={styles.viewer} ref={viewer} aria-label="Live photographs"
        onClose={() => setIndex(null)}
        onKeyDown={event => {
          if (event.key === "ArrowLeft") change(-1);
          if (event.key === "ArrowRight") change(1);
        }}>
        <button type="button" ref={closeButton} className={styles.close} aria-label="Close photograph"
          onClick={() => viewer.current?.close()}>
          <Icon name="x" />
        </button>
        <button type="button" className={styles.backdrop} tabIndex={-1}
          aria-label="Dismiss photograph" onClick={() => viewer.current?.close()} />
        {current && (
          <figure>
            <Photo key={current.name} member={current} full />
            <figcaption>
              <div className={styles.details} aria-live="polite" aria-atomic="true">
                <span className={styles.name}>{current.name}</span>
                <span className={styles.role}>{current.role}</span>
                <Profile member={current} />
              </div>
              <div className={styles.arrows}>
                <button type="button" aria-label="Previous photograph" onClick={() => change(-1)}>
                  <Icon name="arrow-left" />
                </button>
                <button type="button" aria-label="Next photograph" onClick={() => change(1)}>
                  <Icon name="arrow-right" />
                </button>
              </div>
            </figcaption>
          </figure>
        )}
      </dialog>
    </section>
  );
}
