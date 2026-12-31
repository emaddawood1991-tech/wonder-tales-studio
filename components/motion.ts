"use client";

import { useSyncExternalStore } from "react";

// A visitor's choice to hold the moving scenery still. Kept on this device only.
const KEY = "wonder-tales-still";
const listeners = new Set<() => void>();
const read = () => {
  try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
};
let current: boolean | null = null;
const get = () => (current ??= read());

export function setStill(still: boolean) {
  current = still;
  try { localStorage.setItem(KEY, still ? "1" : "0"); } catch { /* private browsing */ }
  listeners.forEach((l) => l());
}

export const useStill = () =>
  useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, get, () => false);
