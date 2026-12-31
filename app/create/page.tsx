"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { WithParams } from "@/components/shared";
import { useProject } from "@/components/useProject";
import { findTemplate, TEMPLATES } from "@/templates";
import { newProject, sampleStory, buildPages } from "@/features/book/model";
import { saveProject } from "@/features/storage/db";
import { Wizard } from "@/features/story-engine/Wizard";

function Start({ initial }: { initial: string }) {
  const router = useRouter();
  const [choice, setChoice] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function begin(demo: boolean) {
    setBusy(true);
    const p = newProject(choice === "own" ? null : choice);
    if (demo) {
      p.child.name = "Robin";
      p.pages = buildPages(p, sampleStory(p));
    }
    try {
      await saveProject(p);
      router.push(demo ? `/editor?id=${p.id}` : `/create?id=${p.id}&step=2`);
    } catch {
      setError("Your browser would not store the book. Private browsing can block this.");
      setBusy(false);
    }
  }

  return (
    <div className="wrap py-10">
      <h1>Create a book</h1>
      <section className="card mt-6 grid max-w-2xl gap-4">
        <h2>1. Select an adventure</h2>
        <label className="field">Adventure
          <select className="input" value={choice} onChange={(e) => setChoice(e.target.value)}>
            <option value="own">Create your own story</option>
            {TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.number}. {t.title} (ages {t.ages})</option>)}
          </select>
        </label>
        <p>{findTemplate(choice)?.premise ?? "Describe your own idea in the next step, then write it yourself or with AI."}</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" disabled={busy} onClick={() => begin(false)}>Personalise this book</button>
          <button className="btn" disabled={busy || choice === "own"} onClick={() => begin(true)}>Open a finished demo book</button>
        </div>
        {error && <p role="alert" className="error">{error}</p>}
      </section>
    </div>
  );
}

function Flow({ id, step }: { id: string; step: number }) {
  const state = useProject(id);
  if (state.status === "loading") return <p className="wrap py-10">Loading your book…</p>;
  if (!state.project) return <p className="wrap py-10">That book is not on this device.</p>;
  return <Wizard project={state.project} update={state.update} flush={state.flush} saved={state.saved} step={step} />;
}

export default function Create() {
  return (
    <WithParams>
      {(params) => {
        const id = params.get("id");
        if (id) return <Flow id={id} step={Math.min(7, Math.max(2, Number(params.get("step")) || 2))} />;
        const wanted = params.get("template");
        const initial = wanted === "own" || findTemplate(wanted) ? wanted! : TEMPLATES[0].id;
        return <Start key={initial} initial={initial} />;
      }}
    </WithParams>
  );
}
