"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CharacterStudio } from "../character-studio/CharacterStudio";
import { ReviewStory } from "./ReviewStory";
import { illustrate, placeArtwork } from "../illustration-engine/PageArt";
import { STYLES } from "../illustration-engine/prompts.ts";
import { buildPages, interiorOf } from "../book/model.ts";
import { hasArtwork } from "../pdf-export/render.ts";
import { AI_ENABLED } from "../flags.ts";
import { AiOff } from "@/components/AiOff";
import { LANGUAGES, PAGE_COUNTS, type Project } from "../book/types.ts";
import { useConnections } from "@/components/connections";
import { PageCanvas } from "@/components/shared";

type Update = (change: (p: Project) => Project, tag?: string) => void;
const STEPS = ["Adventure", "Character", "Photographs", "Style", "Book settings", "Story", "Illustrations", "Edit", "Export"];

/** Rebuild the pages for a new page count, keeping existing story words and pictures. */
function resize(p: Project, interiorPages: Project["interiorPages"]): Project {
  const next = { ...p, interiorPages };
  const old = p.pages.filter((x) => x.kind === "story");
  const pages = buildPages(next, []);
  let n = 0;
  return { ...next, pages: pages.map((page) => {
    if (page.kind !== "story") return p.pages.find((x) => x.kind === page.kind) ?? page;
    return old[n++] ?? page;
  }) };
}

function Basics({ project, update }: { project: Project; update: Update }) {
  const child = (key: keyof Project["child"], value: string) =>
    update((p) => {
      const next = { ...p, child: { ...p.child, [key]: value } };
      if (key === "dedication") {
        next.pages = p.pages.map((page) => page.kind !== "title" ? page : {
          ...page,
          elements: page.elements.map((e, i) => (i === page.elements.length - 1 && e.type === "text" ? { ...e, text: value || `A story for ${p.child.name || "you"}` } : e)),
        });
      }
      return next;
    }, `child-${key}`);
  const field = (key: keyof Project["child"], label: string, max: number) => (
    <label className="field">{label}
      <input className="input" maxLength={max} value={project.child[key]} onChange={(e) => child(key, e.target.value)} />
    </label>
  );
  return (
    <div className="grid gap-4">
      <section className="card grid gap-3 sm:grid-cols-2">
        {field("name", "Child's first name", 40)}
        {field("age", "Age", 10)}
        <label className="field">Pronouns
          <select className="input" value={project.child.pronouns} onChange={(e) => child("pronouns", e.target.value)}>
            <option value="she">she / her</option><option value="he">he / him</option><option value="they">they / them</option>
          </select>
        </label>
        <label className="field">Story language
          <select className="input" value={project.lang} onChange={(e) => update((p) => ({ ...p, lang: e.target.value as Project["lang"] }))}>
            {LANGUAGES.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
          </select>
        </label>
        {field("colors", "Favourite colours", 200)}
        {field("animals", "Favourite animals", 200)}
        {field("interests", "Interests and hobbies", 300)}
        {field("family", "Family members to include (optional)", 500)}
        {field("dedication", "Dedication (optional)", 400)}
        {field("instructions", "Anything else the story should do (optional)", 1000)}
      </section>
      <section className="card grid gap-3">
        <h3>Other characters</h3>
        {project.cast.map((m, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[1fr_1fr_2fr_auto] sm:items-end">
            {(["name", "role", "look"] as const).map((k) => (
              <label key={k} className="field">{{ name: "Name", role: "Who they are", look: "How they look" }[k]}
                <input className="input" maxLength={k === "look" ? 300 : 40} value={m[k]}
                  onChange={(e) => update((p) => ({ ...p, cast: p.cast.map((c, n) => (n === i ? { ...c, [k]: e.target.value } : c)) }), `cast-${i}-${k}`)} />
              </label>
            ))}
            <button className="btn" onClick={() => update((p) => ({ ...p, cast: p.cast.filter((_, n) => n !== i) }))}>Remove</button>
          </div>
        ))}
        <button className="btn justify-self-start" disabled={project.cast.length >= 8}
          onClick={() => update((p) => ({ ...p, cast: [...p.cast, { name: "", role: "sibling", look: "" }] }))}>Add a sibling, parent, grandparent or pet</button>
      </section>
    </div>
  );
}

function Illustrations({ project, update }: { project: Project; update: Update }) {
  const connections = useConnections();
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const targets = project.pages.map((p, i) => i).filter((i) => ["front", "story"].includes(project.pages[i].kind));
  const missing = targets.filter((i) => !hasArtwork(project.pages[i]));

  async function all() {
    setError("");
    for (let n = 0; n < missing.length; n++) {
      setProgress(`Drawing picture ${n + 1} of ${missing.length}. Keep this page open.`);
      const id = project.pages[missing[n]].id;
      try {
        const src = await illustrate(project, missing[n]);
        update((p) => ({ ...p, pages: p.pages.map((x) => (x.id === id ? placeArtwork(x, src) : x)) }));
      } catch (e) {
        setError(`Stopped at picture ${n + 1}: ${(e as Error).message} Press the button to retry the rest.`);
        break;
      }
    }
    setProgress("");
  }

  return (
    <div className="grid gap-4">
      <section className="card grid gap-3">
        <p>{targets.length - missing.length} of {targets.length} pictures are in place. Pages without one print with a plain code-drawn backdrop.</p>
        {!AI_ENABLED && <AiOff what="AI illustration" />}
        {AI_ENABLED && <button className="btn btn-primary justify-self-start" disabled={!!progress || !missing.length || !connections.image || !project.consent.processing} onClick={all}>
          Generate {missing.length} missing {missing.length === 1 ? "picture" : "pictures"}
        </button>}
        {AI_ENABLED && !connections.image && <p className="text-sm"><Link className="link" href="/connections">Connect an image provider</Link>, or upload your own pictures in the editor.</p>}
        {connections.image && !project.consent.processing && <p className="text-sm">Tick the processing agreement in step 3 first.</p>}
        <p role="status" className={progress ? "note" : "sr-only"}>{progress}</p>
        {error && <p role="alert" className="error">{error}</p>}
      </section>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {targets.map((i) => (
          <li key={project.pages[i].id}>
            <PageCanvas project={project} index={i} size={360} label={`Page ${i + 1} preview`} />
            <Link className="link text-sm" href={`/editor?id=${project.id}&page=${i}`}>Change page {i + 1}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Wizard({ project, update, flush, saved, step }: { project: Project; update: Update; flush: () => Promise<void>; saved: string; step: number }) {
  const router = useRouter();
  useEffect(() => { window.scrollTo(0, 0); }, [step]);

  async function go(n: number) {
    await flush();
    if (n === 1) router.push(`/create?template=${project.templateId ?? "own"}`);
    else if (n === 8) router.push(`/editor?id=${project.id}`);
    else if (n === 9) router.push(`/export?id=${project.id}`);
    else router.push(`/create?id=${project.id}&step=${n}`);
  }

  return (
    <div className="wrap py-8">
      <h1>{project.title}</h1>
      <nav aria-label="Book creation steps">
        <ol className="mt-4 flex flex-wrap gap-2">
          {STEPS.map((label, i) => (
            <li key={label}>
              <button className={`btn btn-small ${step === i + 1 ? "btn-primary" : ""}`} aria-current={step === i + 1 ? "step" : undefined}
                disabled={i === 0} onClick={() => go(i + 1)}>{i + 1}. {label}</button>
            </li>
          ))}
        </ol>
      </nav>
      <p role="status" className="mt-2 min-h-5 text-sm">{saved}</p>
      <h2 className="my-3">{step}. {STEPS[step - 1]}</h2>

      {step === 2 && <Basics project={project} update={update} />}
      {step === 3 && <CharacterStudio project={project} update={update} />}
      {step === 4 && (
        <fieldset className="card grid gap-2 sm:grid-cols-2">
          <legend className="sr-only">Illustration style</legend>
          {STYLES.map(([id, label, detail]) => (
            <label key={id} className={`flex cursor-pointer gap-3 rounded-xl border p-3 ${project.style === id ? "border-midnight bg-sage" : "border-rule"}`}>
              <input type="radio" name="style" className="mt-1 h-5 w-5 shrink-0" checked={project.style === id} onChange={() => update((p) => ({ ...p, style: id }))} />
              <span><span className="font-bold">{label}</span><br /><span className="text-sm">{detail}</span></span>
            </label>
          ))}
          <p className="note sm:col-span-2">The style guides AI illustration. It does not restyle the library cover art or pictures you upload.</p>
        </fieldset>
      )}
      {step === 5 && (
        <section className="card grid max-w-2xl gap-3">
          <label className="field">Title
            <input className="input" maxLength={200} value={project.title} onChange={(e) => {
              const title = e.target.value;
              update((p) => ({ ...p, title, pages: p.pages.map((pg) => pg.kind !== "front" && pg.kind !== "title" ? pg : { ...pg, elements: pg.elements.map((el) => (el.type === "text" && el.text === p.title ? { ...el, text: title } : el)) }) }), "title");
            }} />
          </label>
          <p className="text-sm">Size: 8 × 8 in (203.2 × 203.2 mm). Covers are separate from the interior pages.</p>
          <label className="field">Interior pages
            <select className="input" value={project.interiorPages} onChange={(e) => {
              const count = Number(e.target.value) as Project["interiorPages"];
              const dropping = interiorOf(project.pages).length > count;
              if (!dropping || window.confirm("Fewer pages removes story pages from the end. Continue?")) update((p) => resize(p, count));
            }}>
              {PAGE_COUNTS.map((n) => <option key={n} value={n}>{n} pages</option>)}
            </select>
          </label>
          <label className="field">Safe text margin: {Math.round(project.margin * 203.2)} mm
            <input type="range" min={0.04} max={0.14} step={0.01} value={project.margin} onChange={(e) => update((p) => ({ ...p, margin: Number(e.target.value) }), "margin")} />
          </label>
          <label className="flex items-center gap-2"><input type="checkbox" className="h-5 w-5" checked={project.pageNumbers} onChange={(e) => update((p) => ({ ...p, pageNumbers: e.target.checked }))} />Page numbers</label>
        </section>
      )}
      {step === 6 && <ReviewStory project={project} update={update} />}
      {step === 7 && <Illustrations project={project} update={update} />}

      <div className="mt-6 flex justify-between gap-3">
        <button className="btn" onClick={() => go(step - 1)}>Back</button>
        <button className="btn btn-primary" onClick={() => go(step + 1)}>Next: {STEPS[step]}</button>
      </div>
    </div>
  );
}
