"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getProject, saveProject } from "@/features/storage/db";
import type { Project } from "@/features/book/types";

type History = { past: Project[]; present: Project | null; future: Project[] };

/** Loads one project, autosaves it and keeps undo/redo history. */
export function useProject(id: string | null) {
  const [history, setHistory] = useState<History>({ past: [], present: null, future: [] });
  const [status, setStatus] = useState<"loading" | "ready" | "missing">("loading");
  const [saved, setSaved] = useState("");
  const dirty = useRef<Project | null>(null);
  const lastPush = useRef({ tag: "", at: 0 });

  useEffect(() => {
    if (!id) return;
    let live = true;
    getProject(id).then((p) => {
      if (!live) return;
      setHistory({ past: [], present: p ?? null, future: [] });
      setStatus(p ? "ready" : "missing");
    }).catch(() => live && setStatus("missing"));
    return () => { live = false; };
  }, [id]);

  const flush = useCallback(() => {
    const p = dirty.current;
    if (!p) return Promise.resolve();
    dirty.current = null;
    return saveProject(p).then(() => setSaved("Saved on this device"))
      .catch(() => setSaved("Could not save. Browser storage may be full."));
  }, []);

  useEffect(() => {
    if (!history.present) return;
    const timer = setTimeout(flush, 500);
    return () => clearTimeout(timer);
  }, [history.present, flush]);

  useEffect(() => {
    window.addEventListener("pagehide", flush);
    return () => { window.removeEventListener("pagehide", flush); void flush(); };
  }, [flush]);

  /** Edits sharing a `tag` within a second (typing, dragging) form one undo step. */
  const update = useCallback((change: (p: Project) => Project, tag = "") => {
    const now = Date.now();
    const merge = tag !== "" && lastPush.current.tag === tag && now - lastPush.current.at < 1000;
    lastPush.current = { tag, at: now };
    setHistory((h) => {
      if (!h.present) return h;
      const next = change(h.present);
      if (next === h.present) return h;
      dirty.current = next;
      setSaved("Saving…");
      return { past: merge ? h.past : [...h.past.slice(-49), h.present], present: next, future: [] };
    });
  }, []);

  const step = useCallback((from: "past" | "future") => {
    lastPush.current = { tag: "", at: 0 };
    setHistory((h) => {
      if (!h.present || !h[from].length) return h;
      const next = from === "past" ? h.past.at(-1)! : h.future[0];
      dirty.current = next;
      return from === "past"
        ? { past: h.past.slice(0, -1), present: next, future: [h.present, ...h.future] }
        : { past: [...h.past, h.present], present: next, future: h.future.slice(1) };
    });
  }, []);

  return {
    project: history.present, status: id ? status : ("missing" as const), saved, update, flush,
    undo: () => step("past"), redo: () => step("future"),
    canUndo: history.past.length > 0, canRedo: history.future.length > 0,
  };
}
