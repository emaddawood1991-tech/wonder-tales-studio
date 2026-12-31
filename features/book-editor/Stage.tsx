"use client";

import { useRef } from "react";
import { PageCanvas } from "@/components/shared";
import type { Element, Project } from "../book/types.ts";

export type Patch = (elementId: string, change: Partial<Element>, tag: string) => void;
type Drag = { id: string; resize: boolean; px: number; py: number; x: number; y: number; w: number; h: number };

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** The rendered page with draggable outlines over each element. Arrow keys move, Shift+arrows resize. */
export function Stage({ project, index, selected, onSelect, patch, onDelete, onFile }: {
  project: Project; index: number; selected: string | null; onSelect: (id: string | null) => void;
  patch: Patch; onDelete: (id: string) => void; onFile: (file: File) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const page = project.pages[index];

  function start(e: React.PointerEvent, el: Element, resize: boolean) {
    e.preventDefault();
    e.stopPropagation();
    onSelect(el.id);
    (e.currentTarget as HTMLElement).focus();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: el.id, resize, px: e.clientX, py: e.clientY, x: el.x, y: el.y, w: el.w, h: el.h };
  }

  function move(e: React.PointerEvent) {
    const d = drag.current;
    if (!d || !box.current) return;
    const size = box.current.clientWidth;
    const dx = (e.clientX - d.px) / size;
    const dy = (e.clientY - d.py) / size;
    patch(d.id, d.resize
      ? { w: clamp(d.w + dx, 0.08, 1 - d.x), h: clamp(d.h + dy, 0.05, 1 - d.y) }
      : { x: clamp(d.x + dx, 0, 1 - d.w), y: clamp(d.y + dy, 0, 1 - d.h) }, `drag-${d.id}`);
  }

  function key(e: React.KeyboardEvent, el: Element) {
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); onDelete(el.id); return; }
    const step = 0.01;
    const delta: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const d = delta[e.key];
    if (!d) return;
    e.preventDefault();
    patch(el.id, e.shiftKey
      ? { w: clamp(el.w + d[0], 0.08, 1 - el.x), h: clamp(el.h + d[1], 0.05, 1 - el.y) }
      : { x: clamp(el.x + d[0], 0, 1 - el.w), y: clamp(el.y + d[1], 0, 1 - el.h) }, `key-${el.id}`);
  }

  return (
    <div ref={box} className="relative shadow-xl" onPointerDown={() => onSelect(null)}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) onFile(f); }}>
      <PageCanvas project={project} index={index} size={900} label={`Page ${index + 1}: ${page.elements.map((e) => (e.type === "text" ? e.text : "picture")).join(". ")}`} />
      {/* safe margin guide */}
      <div aria-hidden className="pointer-events-none absolute border border-dashed border-bronze/50" style={{ inset: `${project.margin * 100}%` }} />
      {page.elements.map((el, i) => (
        <div key={el.id} role="button" tabIndex={0}
          aria-label={`${el.type === "text" ? `Text: ${el.text.slice(0, 40)}` : "Picture"}, layer ${i + 1}. Arrow keys move, Shift with arrows resizes, Delete removes.`}
          aria-pressed={selected === el.id}
          className={`absolute touch-none cursor-move ${selected === el.id ? "outline-2 outline-bronze outline" : "hover:outline hover:outline-1 hover:outline-plum"}`}
          style={{ left: `${el.x * 100}%`, top: `${el.y * 100}%`, width: `${el.w * 100}%`, height: `${el.h * 100}%`, zIndex: i + 1 }}
          onPointerDown={(e) => start(e, el, false)} onPointerMove={move} onPointerUp={() => (drag.current = null)}
          onFocus={() => onSelect(el.id)} onKeyDown={(e) => key(e, el)}>
          {selected === el.id && (
            <span aria-hidden className="absolute -bottom-3 -right-3 h-6 w-6 cursor-nwse-resize rounded-full border-2 border-cream bg-midnight"
              onPointerDown={(e) => start(e, el, true)} onPointerMove={move} onPointerUp={(e) => { e.stopPropagation(); drag.current = null; }} />
          )}
        </div>
      ))}
    </div>
  );
}
