"use client";

import Link from "next/link";
import { useState } from "react";
import { CONTROLS, pagePrompt, type Controls } from "./prompts.ts";
import { readImageFile, shrink } from "./images.ts";
import { image } from "../book/model.ts";
import type { Page, Project } from "../book/types.ts";
import { AI_ENABLED } from "../flags.ts";
import { requestImage, useConnections } from "@/components/connections";

type Update = (change: (p: Project) => Project, tag?: string) => void;

/** Puts artwork on a page: replaces the first picture if there is one, else adds one underneath the text. */
export function placeArtwork(page: Page, src: string): Page {
  const first = page.elements.findIndex((e) => e.type === "image");
  if (first >= 0) {
    return { ...page, elements: page.elements.map((e, i) => (i === first && e.type === "image" ? { ...e, src, zoom: 1, panX: 0, panY: 0 } : e)) };
  }
  const full = page.kind === "front" || page.kind === "back";
  return { ...page, elements: [image(src, full ? { h: 1 } : {}), ...page.elements] };
}

export async function illustrate(project: Project, index: number, controls: Controls = {}) {
  const references = [
    ...(project.sheet.approved && project.sheet.src ? [project.sheet.src] : []),
    ...project.photos,
  ].slice(0, 4);
  return requestImage(pagePrompt(project, index, controls), await Promise.all(references.map((s) => shrink(s))));
}

export function PageArt({ project, index, update }: { project: Project; index: number; update: Update }) {
  const connections = useConnections();
  const [controls, setControls] = useState<Controls>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const page = project.pages[index];
  const set = (change: (p: Page) => Page) => update((p) => ({ ...p, pages: p.pages.map((x) => (x.id === page.id ? change(x) : x)) }));

  async function run(task: () => Promise<string>) {
    setBusy(true);
    setError("");
    try {
      const src = await task();
      set((p) => placeArtwork(p, src));
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  return (
    <div className="grid gap-3">
      <label className="field">Picture description
        <textarea className="input" rows={3} maxLength={2000} value={page.illustrationNote}
          onChange={(e) => update((p) => ({ ...p, pages: p.pages.map((x) => (x.id === page.id ? { ...x, illustrationNote: e.target.value } : x)) }), `note-${page.id}`)} />
      </label>
      <details>
        <summary className="cursor-pointer py-1 text-sm font-bold">Direction</summary>
        <div className="mt-2 grid gap-2">
          {(Object.keys(CONTROLS) as (keyof typeof CONTROLS)[]).map((k) => (
            <label key={k} className="field capitalize">{k}
              <select className="input" value={controls[k] ?? CONTROLS[k][0]} onChange={(e) => setControls({ ...controls, [k]: e.target.value })}>
                {CONTROLS[k].map((v) => <option key={v}>{v}</option>)}
              </select>
            </label>
          ))}
        </div>
      </details>
      {AI_ENABLED && <button className="btn btn-primary" disabled={busy || !connections.image || !project.consent.processing}
        onClick={() => run(() => illustrate(project, index, controls))}>
        {busy ? "Drawing…" : page.elements.some((e) => e.type === "image") ? "Regenerate picture" : "Generate picture"}
      </button>}
      {AI_ENABLED && !connections.image && <p className="text-sm"><Link className="link" href="/connections">Connect an image provider</Link> to generate, or upload your own.</p>}
      {connections.image && !project.consent.processing && <p className="text-sm">Agree to AI processing in <Link className="link" href={`/characters?id=${project.id}`}>Character Studio</Link> first.</p>}
      <label className="field">Upload or replace picture
        <input className="input" type="file" accept="image/jpeg,image/png,image/webp"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) void run(() => readImageFile(f)); e.target.value = ""; }} />
      </label>
      {error && <p role="alert" className="error">{error}</p>}
    </div>
  );
}
