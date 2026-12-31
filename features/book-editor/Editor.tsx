"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Stage, type Patch } from "./Stage";
import { Inspector } from "./Inspector";
import { placeArtwork } from "../illustration-engine/PageArt";
import { readImageFile } from "../illustration-engine/images.ts";
import { addPage, deletePage, duplicatePage, movePage } from "../book/model.ts";
import { isRtl, type Project } from "../book/types.ts";
import { PageCanvas } from "@/components/shared";

type Props = {
  project: Project; saved: string; start: number;
  update: (change: (p: Project) => Project, tag?: string) => void;
  flush: () => Promise<void>; undo: () => void; redo: () => void; canUndo: boolean; canRedo: boolean;
};

const nameOf = (p: Project, i: number) => ({ front: "Front cover", back: "Back cover", title: "Dedication", end: "End page", story: `Page ${i}` })[p.pages[i].kind];

function Reader({ project, start, onClose }: { project: Project; start: number; onClose: () => void }) {
  const [at, setAt] = useState(start);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    ref.current?.requestFullscreen?.().catch(() => {});
    return () => { if (document.fullscreenElement) void document.exitFullscreen().catch(() => {}); };
  }, []);
  const last = project.pages.length - 1;
  const go = (d: number) => setAt((n) => Math.min(last, Math.max(0, n + d)));
  const forward = isRtl(project.lang) ? "ArrowLeft" : "ArrowRight";
  return (
    <dialog ref={ref} onClose={onClose} aria-label="Reading mode" className="m-0 h-full max-h-none w-full max-w-none bg-midnight p-4 text-cream"
      onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") go(e.key === forward ? 1 : -1); }}>
      <div className="mx-auto flex h-full max-w-[min(100%,82vh)] flex-col justify-center gap-4">
        <PageCanvas project={project} index={at} size={1200} label={`${nameOf(project, at)}. ${project.pages[at].elements.map((e) => (e.type === "text" ? e.text : "")).join(" ")}`} />
        <div className="flex items-center justify-between gap-3">
          <button className="btn border-cream hover:text-midnight" disabled={at === 0} onClick={() => go(-1)}>Previous</button>
          <span>{at + 1} / {last + 1}</span>
          <button className="btn border-cream hover:text-midnight" disabled={at === last} onClick={() => go(1)}>Next</button>
          <button className="btn border-cream hover:text-midnight" autoFocus onClick={() => ref.current?.close()}>Close</button>
        </div>
      </div>
    </dialog>
  );
}

export function Editor({ project, update, flush, saved, undo, redo, canUndo, canRedo, start }: Props) {
  const [at, setAt] = useState(start);
  const [selected, setSelected] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);
  const [spread, setSpread] = useState(false);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");
  const dragFrom = useRef<number | null>(null);
  const index = Math.min(at, project.pages.length - 1);
  const page = project.pages[index];
  const movable = page.kind !== "front" && page.kind !== "back";

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || (e.target as HTMLElement).matches("input, textarea")) return;
      const k = e.key.toLowerCase();
      if (k === "z" && !e.shiftKey) { e.preventDefault(); undo(); }
      else if (k === "y" || (k === "z" && e.shiftKey)) { e.preventDefault(); redo(); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [undo, redo]);

  const patch: Patch = useCallback((elementId, change, tag) => {
    update((p) => ({
      ...p,
      pages: p.pages.map((pg) => pg.elements.some((e) => e.id === elementId)
        ? { ...pg, elements: pg.elements.map((e) => (e.id === elementId ? ({ ...e, ...change } as typeof e) : e)) }
        : pg),
    }), tag);
  }, [update]);

  const pages = (change: (list: Project["pages"]) => Project["pages"], next: number) => {
    update((p) => ({ ...p, pages: change(p.pages) }));
    setAt(next);
    setSelected(null);
  };

  async function dropFile(file: File) {
    setError("");
    try {
      const src = await readImageFile(file);
      update((p) => ({ ...p, pages: p.pages.map((x) => (x.id === page.id ? placeArtwork(x, src) : x)) }));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const partner = index % 2 ? index + 1 : index - 1;
  const showPartner = spread && project.pages[partner] && page.kind !== "front" && page.kind !== "back";

  return (
    <div className="px-3 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="me-3 !text-2xl">{project.title}</h1>
        <button className="btn btn-small" onClick={undo} disabled={!canUndo}>Undo</button>
        <button className="btn btn-small" onClick={redo} disabled={!canRedo}>Redo</button>
        <button className="btn btn-small" onClick={() => { void flush(); }}>Save</button>
        <button className="btn btn-small" aria-pressed={spread} onClick={() => setSpread(!spread)}>{spread ? "Single page" : "Two-page view"}</button>
        <label className="flex items-center gap-2 text-sm font-bold">Zoom
          <input type="range" min={50} max={200} step={10} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />{zoom}%
        </label>
        <button className="btn btn-small" onClick={() => setReading(true)}>Read fullscreen</button>
        <Link className="btn btn-small" href={`/create?id=${project.id}&step=6`}>Story review</Link>
        <Link className="btn btn-small btn-primary" href={`/export?id=${project.id}`}>Export</Link>
        <span role="status" className="text-sm">{saved}</span>
      </div>
      {error && <p role="alert" className="error mt-2">{error}</p>}

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[11rem_minmax(0,1fr)_19rem]">
        <aside aria-label="Pages" className="order-2 min-w-0 lg:order-1">
          <div className="mb-2 flex flex-wrap gap-1">
            <button className="btn btn-small" onClick={() => pages((l) => addPage(l, index), Math.min(Math.max(index + 1, 1), project.pages.length - 1))}>Add page</button>
            <button className="btn btn-small" disabled={!movable} onClick={() => pages((l) => duplicatePage(l, index), index + 1)}>Duplicate</button>
            <button className="btn btn-small" disabled={!movable} onClick={() => pages((l) => deletePage(l, index), Math.max(0, index - 1))}>Delete</button>
            <button className="btn btn-small" disabled={!movable || index <= 1} onClick={() => pages((l) => movePage(l, index, index - 1), index - 1)}>Move up</button>
            <button className="btn btn-small" disabled={!movable || index >= project.pages.length - 2} onClick={() => pages((l) => movePage(l, index, index + 1), index + 1)}>Move down</button>
          </div>
          <ol className="flex gap-2 overflow-x-auto lg:max-h-[75vh] lg:flex-col lg:overflow-y-auto">
            {project.pages.map((p, i) => (
              <li key={p.id} className="w-28 shrink-0 lg:w-full">
                <button className={`w-full rounded-lg border-2 p-1 text-xs font-bold ${i === index ? "border-midnight bg-sage" : "border-rule"}`}
                  aria-current={i === index ? "page" : undefined} draggable={p.kind !== "front" && p.kind !== "back"}
                  onDragStart={(e) => { dragFrom.current = i; e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(i)); }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => { const from = dragFrom.current; if (from !== null && p.kind !== "front" && p.kind !== "back") pages((l) => movePage(l, from, i), i); dragFrom.current = null; }}
                  onClick={() => { setAt(i); setSelected(null); }}>
                  <PageCanvas project={project} index={i} size={160} label="" />
                  <span>{nameOf(project, i)}</span>
                </button>
              </li>
            ))}
          </ol>
        </aside>

        <section aria-label="Canvas" className="order-1 overflow-auto p-3 lg:order-2 lg:max-h-[85vh]">
          <div className="mx-auto flex items-start justify-center gap-1" style={{ width: `${zoom}%` }} dir={isRtl(project.lang) ? "rtl" : "ltr"}>
            {showPartner && partner < index && <div className="w-1/2 opacity-80"><PageCanvas project={project} index={partner} size={700} label={nameOf(project, partner)} /></div>}
            <div className={showPartner ? "w-1/2" : "w-full max-w-[44rem]"} dir="ltr">
              <Stage project={project} index={index} selected={selected} onSelect={setSelected} patch={patch} onFile={dropFile}
                onDelete={(id) => { update((p) => ({ ...p, pages: p.pages.map((x) => ({ ...x, elements: x.elements.filter((e) => e.id !== id) })) })); setSelected(null); }} />
            </div>
            {showPartner && partner > index && <div className="w-1/2 opacity-80"><PageCanvas project={project} index={partner} size={700} label={nameOf(project, partner)} /></div>}
          </div>
          <p className="mt-3 text-center text-sm">{nameOf(project, index)}. Drag to move, drag the dot to resize, or drop an image file on the page.</p>
        </section>

        <aside aria-label="Formatting" className="order-3 lg:max-h-[85vh] lg:overflow-y-auto">
          <Inspector project={project} index={index} selected={selected} patch={patch} update={update} onSelect={setSelected} />
        </aside>
      </div>
      {reading && <Reader project={project} start={index} onClose={() => setReading(false)} />}
    </div>
  );
}
