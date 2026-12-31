"use client";

import { PageArt } from "../illustration-engine/PageArt";
import { image, text } from "../book/model.ts";
import type { Element, Page, Project } from "../book/types.ts";
import type { Patch } from "./Stage";

type Update = (change: (p: Project) => Project, tag?: string) => void;

const Range = ({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void }) => (
  <label className="field">{label}
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
  </label>
);

/** Ready-made arrangements of the first picture and first text block. */
function applyLayout(page: Page, layout: string, margin: number): Page {
  const inner = 1 - margin * 2;
  let pictureDone = false;
  let textDone = false;
  return {
    ...page,
    elements: page.elements.map((e) => {
      if (e.type === "image" && !pictureDone) {
        pictureDone = true;
        const box = { below: { x: 0, y: 0, w: 1, h: 0.68 }, above: { x: 0, y: 0.32, w: 1, h: 0.68 }, full: { x: 0, y: 0, w: 1, h: 1 } }[layout];
        return box ? { ...e, ...box } : e;
      }
      if (e.type === "text" && !textDone) {
        textDone = true;
        const box = {
          below: { x: margin, y: 0.7, w: inner, h: 1 - margin - 0.71, panel: false },
          above: { x: margin, y: margin, w: inner, h: 0.3 - margin, panel: false },
          full: { x: margin, y: 0.7, w: inner, h: 1 - margin - 0.71, panel: true },
          words: { x: margin, y: margin, w: inner, h: inner, panel: false },
        }[layout];
        return box ? { ...e, ...box } : e;
      }
      return e;
    }),
  };
}

export function Inspector({ project, index, selected, patch, update, onSelect }: {
  project: Project; index: number; selected: string | null; patch: Patch; update: Update; onSelect: (id: string | null) => void;
}) {
  const page = project.pages[index];
  const element = page.elements.find((e) => e.id === selected);
  const setPage = (change: (p: Page) => Page, tag = "") => update((p) => ({ ...p, pages: p.pages.map((x) => (x.id === page.id ? change(x) : x)) }), tag);
  const set = (change: Partial<Element>, tag = "") => element && patch(element.id, change, tag);

  function reorder(to: number) {
    if (!element) return;
    setPage((p) => {
      const rest = p.elements.filter((e) => e.id !== element.id);
      const at = Math.min(Math.max(p.elements.indexOf(element) + to, 0), rest.length);
      rest.splice(at, 0, element);
      return { ...p, elements: rest };
    });
  }

  function add(el: Element) {
    setPage((p) => ({ ...p, elements: [...p.elements, el] }));
    onSelect(el.id);
  }

  return (
    <div className="grid gap-4">
      <section className="card grid gap-2 !p-3">
        <h2 className="!text-base">Page</h2>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-small" onClick={() => add(text("New text", { y: 0.4 }))}>Add text</button>
          {!page.elements.some((e) => e.type === "image") && project.sheet.src && (
            <button className="btn btn-small" onClick={() => add(image(project.sheet.src!))}>Add reference sheet</button>
          )}
        </div>
        <label className="field">Layout
          <select className="input" value="" onChange={(e) => setPage((p) => applyLayout(p, e.target.value, project.margin))}>
            <option value="" disabled>Choose a layout</option>
            <option value="below">Picture above, words below</option>
            <option value="above">Words above, picture below</option>
            <option value="full">Full-page picture, words on a panel</option>
            <option value="words">Words only, centred</option>
          </select>
        </label>
        <label className="field">Background colour
          <input type="color" className="input !p-1" value={page.bg} onChange={(e) => setPage((p) => ({ ...p, bg: e.target.value }), "bg")} />
        </label>
      </section>

      {element && (
        <section className="card grid gap-3 !p-3">
          <h2 className="!text-base">{element.type === "text" ? "Text" : "Picture"}</h2>
          {element.type === "text" ? (
            <>
              <label className="field">Words
                <textarea className="input" dir="auto" rows={4} maxLength={4000} value={element.text} onChange={(e) => set({ text: e.target.value }, `words-${element.id}`)} />
              </label>
              <Range label={`Size: ${element.size} pt`} value={element.size} min={8} max={72} step={1} onChange={(size) => set({ size }, "size")} />
              <label className="field">Typeface
                <select className="input" value={element.font} onChange={(e) => set({ font: e.target.value as "serif" })}>
                  <option value="serif">Book serif (Lora)</option><option value="display">Headline (Fraunces)</option><option value="rounded">Rounded (Nunito)</option>
                </select>
              </label>
              <label className="field">Alignment
                <select className="input" value={element.align} onChange={(e) => set({ align: e.target.value as "start" })}>
                  <option value="start">Start</option><option value="center">Centre</option><option value="end">End</option>
                </select>
              </label>
              <label className="field">Text colour
                <input type="color" className="input !p-1" value={element.color} onChange={(e) => set({ color: e.target.value }, "color")} />
              </label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5" checked={element.bold} onChange={(e) => set({ bold: e.target.checked })} />Bold</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5" checked={element.panel} onChange={(e) => set({ panel: e.target.checked })} />Panel behind text</label>
            </>
          ) : (
            <>
              <Range label={`Crop zoom: ${element.zoom.toFixed(2)}×`} value={element.zoom} min={1} max={4} step={0.05} onChange={(zoom) => set({ zoom }, "zoom")} />
              <Range label="Move picture left or right" value={element.panX} min={-1} max={1} step={0.02} onChange={(panX) => set({ panX }, "panX")} />
              <Range label="Move picture up or down" value={element.panY} min={-1} max={1} step={0.02} onChange={(panY) => set({ panY }, "panY")} />
              <button className="btn btn-small" onClick={() => set({ x: 0, y: 0, w: 1, h: 1 })}>Fill the page</button>
            </>
          )}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Layers and alignment">
            <button className="btn btn-small" onClick={() => reorder(1)}>Bring forward</button>
            <button className="btn btn-small" onClick={() => reorder(-1)}>Send back</button>
            <button className="btn btn-small" onClick={() => set({ x: (1 - element.w) / 2 })}>Centre across</button>
            <button className="btn btn-small" onClick={() => set({ y: (1 - element.h) / 2 })}>Centre down</button>
            <button className="btn btn-small" onClick={() => { setPage((p) => ({ ...p, elements: p.elements.filter((e) => e.id !== element.id) })); onSelect(null); }}>Delete element</button>
          </div>
        </section>
      )}

      <section className="card !p-3">
        <h2 className="mb-2 !text-base">Illustration</h2>
        <PageArt key={page.id} project={project} index={index} update={update} />
      </section>
    </div>
  );
}
