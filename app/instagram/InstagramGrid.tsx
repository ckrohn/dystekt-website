"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function InstagramGrid({ children }: { children: ReactNode }) {
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Instagram measures each captioned post again when the viewport changes.
    // Keep the CSS fallback height if the frame doesn't send measurements.
    function resizePost(event: MessageEvent) {
      if (event.origin !== "https://www.instagram.com" || !event.source || !grid.current) return;
      const frame = Array.from(grid.current.querySelectorAll("iframe")).find(
        (iframe) => iframe.contentWindow === event.source,
      );
      if (!frame) return;

      let message;
      try {
        message = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
      } catch {
        return;
      }
      const height = message?.details?.height;
      if (message?.type === "MEASURE" && Number.isFinite(height) && height >= 200 && height <= 3000) {
        frame.style.height = `${Math.ceil(height)}px`;
      }
    }

    window.addEventListener("message", resizePost);
    return () => window.removeEventListener("message", resizePost);
  }, []);

  return <div ref={grid} className="instagram-post-grid">{children}</div>;
}
