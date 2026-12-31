"use client";

import { useRef, useState, type ReactNode } from "react";
import { Icon } from "./Icon";

export function ZoomImage({ variant, src, alt, children }: {
  variant: "portrait" | "flyer" | "preview";
  src: string;
  alt: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);

  function enlarge() {
    setOpened(true);
    dialog.current?.showModal();
  }

  return (
    <>
      <button type="button" className={variant} aria-haspopup="dialog"
        aria-label={`Enlarge ${alt}`} onClick={enlarge}>
        {children}
        <span className="zoom-icon"><Icon name="zoom-in" /></span>
      </button>
      <dialog ref={dialog} className="flyer-lightbox" aria-label={alt}>
        <button type="button" aria-label="Close image" onClick={() => dialog.current?.close()}>
          <Icon name="x" />
        </button>
        <button type="button" className="lightbox-backdrop" tabIndex={-1}
          aria-label="Dismiss image" onClick={() => dialog.current?.close()} />
        {opened && <img src={src} alt={alt} />}
      </dialog>
    </>
  );
}
