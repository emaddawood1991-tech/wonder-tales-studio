"use client";

/* eslint-disable @next/next/no-img-element -- these are local data URLs, not remote assets */
import Link from "next/link";
import { useState } from "react";
import type { Project } from "../book/types.ts";
import { AI_ENABLED } from "../flags.ts";
import { AiOff } from "@/components/AiOff";
import { sheetPrompt } from "../illustration-engine/prompts.ts";
import { readImageFile, shrink } from "../illustration-engine/images.ts";
import { requestImage, useConnections } from "@/components/connections";

type Update = (change: (p: Project) => Project, tag?: string) => void;

const FIELDS = [
  ["face", "Facial features"], ["hair", "Hair colour and style"], ["eyes", "Eye colour"], ["skin", "Skin tone"],
  ["age", "Age appearance"], ["clothing", "Clothing"], ["accessories", "Accessories"], ["proportions", "Body proportions"], ["expressions", "Expressions"],
] as const;

export function CharacterStudio(props: { project: Project; update: Update }) {
  return AI_ENABLED ? <Studio {...props} /> : <AiOff what="Reference photo upload and character drawing" />;
}

function Studio({ project, update }: { project: Project; update: Update }) {
  const connections = useConnections();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { guardian, processing } = project.consent;

  const consent = (key: "guardian" | "processing", value: boolean) =>
    update((p) => ({ ...p, consent: { ...p.consent, [key]: value }, photos: key === "guardian" && !value ? [] : p.photos }));

  async function addPhotos(files: FileList | null) {
    setError("");
    try {
      const added = await Promise.all([...(files ?? [])].slice(0, 3 - project.photos.length).map((f) => readImageFile(f, 1024)));
      update((p) => ({ ...p, photos: [...p.photos, ...added].slice(0, 3) }));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function generate() {
    setBusy(true);
    setError("");
    try {
      const refs = await Promise.all(project.photos.map((s) => shrink(s)));
      const src = await requestImage(sheetPrompt(project), refs);
      update((p) => ({ ...p, sheet: { src, approved: false } }));
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  async function replaceSheet(file: File | undefined) {
    if (!file) return;
    try {
      const src = await readImageFile(file, 2048);
      update((p) => ({ ...p, sheet: { src, approved: false } }));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="grid gap-4">
      <section className="card grid gap-3">
        <h3>Reference photographs (optional, up to 3)</h3>
        <label className="flex gap-3 text-sm">
          <input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={guardian} onChange={(e) => consent("guardian", e.target.checked)} />
          <span>I am the parent or legal guardian of every child in these photographs, or I have that person&apos;s permission to use them.</span>
        </label>
        <label className="flex gap-3 text-sm">
          <input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={processing} onChange={(e) => consent("processing", e.target.checked)} />
          <span>I agree that when I press a generate button, the story details and any photographs are sent to the AI provider I chose, which processes and may keep them under its own policies. <Link className="link" href="/privacy">How this works</Link></span>
        </label>
        <p className="text-sm">Photographs are resized, stripped of camera metadata and kept only in this browser until you remove them.</p>
        <div className="flex flex-wrap gap-3">
          {project.photos.map((src, i) => (
            <figure key={i} className="w-32">
              <img src={src} alt={`Reference photograph ${i + 1}`} className="aspect-square w-32 rounded-lg object-cover" />
              <button className="btn btn-small mt-1 w-full" onClick={() => update((p) => ({ ...p, photos: p.photos.filter((_, n) => n !== i) }))}>Remove</button>
            </figure>
          ))}
        </div>
        <label className="field">Add photographs
          <input className="input" type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={!guardian || project.photos.length >= 3}
            onChange={(e) => { void addPhotos(e.target.files); e.target.value = ""; }} />
        </label>
      </section>

      <section className="card grid gap-3 sm:grid-cols-2">
        <h3 className="sm:col-span-2">Character profile</h3>
        {FIELDS.map(([key, label]) => (
          <label key={key} className="field">{label}
            <input className="input" maxLength={200} value={project.character[key]}
              onChange={(e) => update((p) => ({ ...p, character: { ...p.character, [key]: e.target.value }, sheet: { ...p.sheet, approved: false } }), `char-${key}`)} />
          </label>
        ))}
      </section>

      <section className="card grid gap-3">
        <h3>Character reference sheet</h3>
        <p className="text-sm">Front, side, three-quarter and full-body views with happy and surprised faces. AI illustration cannot keep a face perfectly the same on every page, so check each picture and regenerate or replace the ones that drift.</p>
        {project.sheet.src && <img src={project.sheet.src} alt="Character reference sheet" className="max-w-md rounded-lg border border-rule" />}
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" onClick={generate} disabled={busy || !processing || !connections.image}>
            {busy ? "Drawing…" : project.sheet.src ? "Regenerate sheet" : "Generate sheet"}
          </button>
          {project.sheet.src && (
            <>
              <button className="btn" aria-pressed={project.sheet.approved} onClick={() => update((p) => ({ ...p, sheet: { ...p.sheet, approved: !p.sheet.approved } }))}>
                {project.sheet.approved ? "Approved ✓" : "Approve character"}
              </button>
              <button className="btn" onClick={() => update((p) => ({ ...p, sheet: { src: null, approved: false } }))}>Remove sheet</button>
            </>
          )}
        </div>
        <label className="field">Or upload your own reference
          <input className="input" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { void replaceSheet(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        {!connections.image && <p className="note">To generate a sheet, <Link className="link" href="/connections">connect an image provider</Link>. You can skip this step.</p>}
        {!processing && connections.image && <p className="note">Tick the processing agreement above to generate.</p>}
        {error && <p role="alert" className="error">{error}</p>}
      </section>
    </div>
  );
}
