"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "../components/Icon";
import styles from "./archive.module.css";

export function PhotoCredit({ handle }: { handle: string }) {
  return (
    <a className={styles.credit} href={`https://www.instagram.com/${handle}`} target="_blank" rel="noreferrer">
      Photos by @{handle} <Icon name="arrow-up-right" />
    </a>
  );
}

type ViewerProps = {
  images: { src: string; thumbnail: string; alt: string; caption: string }[];
  initial: number;
  credit?: string;
  onClose: () => void;
};

export function ImageViewer({ images, initial, credit, onClose }: ViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(initial);
  const image = images[index];
  const stripStart = Math.max(0, Math.min(index - 3, images.length - 7));

  const step = useCallback((delta: number) => {
    setIndex(value => (value + delta + images.length) % images.length);
  }, [images.length]);

  useEffect(() => {
    const modal = dialog.current!;
    function onKey(event: KeyboardEvent) {
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    }
    function dismiss(event: MouseEvent) {
      if (event.target === modal) modal.close();
    }
    // Keep a horizontal swipe from starting a scroll that consumes the next tap.
    // Leave vertical scrolling and pinch zoom to the browser.
    function onMove(event: TouchEvent) {
      if (!start.current || !event.cancelable || event.touches.length !== 1) return;
      const { clientX, clientY } = event.touches[0];
      const dx = Math.abs(clientX - start.current.x);
      if (dx > 8 && dx > Math.abs(clientY - start.current.y)) event.preventDefault();
    }
    modal.showModal();
    modal.addEventListener("keydown", onKey);
    modal.addEventListener("click", dismiss);
    modal.addEventListener("touchmove", onMove, { passive: false });
    return () => {
      modal.removeEventListener("keydown", onKey);
      modal.removeEventListener("click", dismiss);
      modal.removeEventListener("touchmove", onMove);
    };
  }, [step]);

  return (
    <dialog ref={dialog} className={styles.viewer} aria-label={image.caption} onClose={onClose}
      onTouchStart={event => {
        const touch = event.touches[0];
        start.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
      }}
      onTouchCancel={() => { start.current = null; }}
      onTouchEnd={event => {
        if (!start.current || (window.visualViewport?.scale ?? 1) > 1) return;
        const touch = event.changedTouches[0];
        const dx = touch.clientX - start.current.x;
        const dy = touch.clientY - start.current.y;
        start.current = null;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
      }}>
      <button type="button" className={styles.close} aria-label="Close image"
        onClick={() => dialog.current?.close()}><Icon name="x" /></button>
      <img key={image.src} src={image.src} alt={image.alt} />
      {images.length > 1 && (
        <>
          <button type="button" className={styles.previous} aria-label="Previous image"
            onClick={() => step(-1)}><Icon name="arrow-left" /></button>
          <button type="button" className={styles.next} aria-label="Next image"
            onClick={() => step(1)}><Icon name="arrow-right" /></button>
        </>
      )}
      <div className={styles.description}>
        {images.length > 1 && (
          <div className={styles.filmstrip} role="group" aria-label="Image previews">
            {images.slice(stripStart, stripStart + 7).map((item, offset) => (
              <button type="button" key={item.src} onClick={() => setIndex(stripStart + offset)}
                aria-current={index === stripStart + offset ? "true" : undefined}
                aria-label={`View image ${stripStart + offset + 1} of ${images.length}`}>
                <img src={item.thumbnail} alt="" />
              </button>
            ))}
          </div>
        )}
        <p aria-live="polite">
          {images.length > 1 && <span>{index + 1} / {images.length}</span>}
          {image.caption}
        </p>
        {credit && <PhotoCredit handle={credit} />}
      </div>
    </dialog>
  );
}
