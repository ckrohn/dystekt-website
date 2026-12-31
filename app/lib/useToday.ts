"use client";

import { useSyncExternalStore } from "react";
import { getLocalDate, getToday } from "./gigs";

function subscribe(onChange: () => void) {
  const interval = window.setInterval(onChange, 60_000);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.clearInterval(interval);
    document.removeEventListener("visibilitychange", onChange);
  };
}

// Hydrate the exported HTML with its original date, then use the visitor’s local day.
export function useToday(buildDay: string) {
  const day = useSyncExternalStore(subscribe, getToday, () => buildDay);
  return getLocalDate(day);
}
