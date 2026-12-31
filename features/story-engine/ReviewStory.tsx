"use client";

import Link from "next/link";
import { useState } from "react";
import { writeStory, translatePrompt, parseDraft, type Draft } from "./pipeline.ts";
import { sampleStory, storyPageCount, buildPages, text } from "../book/model.ts";
import { LANGUAGES, type Page, type Project } from "../book/types.ts";
import { proseFlags } from "../humanizer/rules.ts";
import { AI_ENABLED } from "../flags.ts";
import { AiOff } from "@/components/AiOff";
import { requestText, useConnections } from "@/components/connections";

type Update = (change: (p: Project) => Project, tag?: string) => void;

const words = (page: Page) => page.elements.find((e) => e.type === "text");
const hasWords = (p: Project) => p.pages.some((x) => x.kind === "story" && x.elements.some((e) => e.type === "text" && e.text.trim()));

export function ReviewStory({ project, update }: { project: Project; update: Update }) {
  const connections = useConnections();
  const [stage, setStage] = useState("");
  const [error, setError] = useState("");
  const [language, setLanguage] = useState("ar");
  const story = project.pages.filter((p) => p.kind === "story");
  const canSample = project.templateId && project.interiorPages === 12;

  function apply(draft: Draft) {
    update((p) => ({ ...p, title: draft.title, pages: buildPages({ ...p, title: draft.title }, draft.pages) }));
  }

  const replaceOk = () => !hasWords(project) || window.confirm("This replaces the current pages, including your edits. Continue?");

  async function generate(task: () => Promise<Draft>) {
    if (!replaceOk()) return;
    setError("");
    try {
      apply(await task());
    } catch (e) {
      setError((e as Error).message);
    }
    setStage("");
  }

  async function translate(): Promise<Draft> {
    const current = { title: project.title, pages: story.map((p) => ({ text: words(p)?.text ?? "", note: p.illustrationNote })) };
    const label = LANGUAGES.find((l) => l.id === language)!.label;
    setStage(`Translating into ${label}`);
    const { system, prompt } = translatePrompt(current, label);
    const out = parseDraft(await requestText(system, prompt), current.pages.length);
    update((p) => ({ ...p, lang: language as Project["lang"] }));
    return out;
  }

  const setWords = (id: string, value: string) =>
    update((p) => ({
      ...p,
      pages: p.pages.map((x) => {
        if (x.id !== id) return x;
        const found = words(x);
        return {
          ...x,
          approved: false,
          elements: found ? x.elements.map((e) => (e.id === found.id && e.type === "text" ? { ...e, text: value } : e)) : [...x.elements, text(value)],
        };
      }),
    }), `words-${id}`);

  return (
    <div className="grid gap-4">
      <section className="card grid gap-3">
        <h3>Write the story</h3>
        <div className="flex flex-wrap gap-2">
          {AI_ENABLED && <button className="btn btn-primary" disabled={!!stage || !connections.text || !project.consent.processing}
            onClick={() => generate(() => writeStory(project, requestText, setStage))}>
            {stage ? "Working…" : "Write with AI"}
          </button>}
          <button className="btn" disabled={!canSample || !!stage}
            onClick={() => { if (replaceOk()) { update((p) => ({ ...p, lang: "en" })); apply({ title: project.title, pages: sampleStory(project) }); } }}>
            Use the sample story (no key needed)
          </button>
        </div>
        {!canSample && <p className="text-sm">The written sample stories are in English, for 12-page books made from a library adventure. Other books need an AI provider or your own words below.</p>}
        {!AI_ENABLED && <AiOff what="AI story writing and translation" />}
        {AI_ENABLED && !connections.text && <p className="text-sm"><Link className="link" href="/connections">Connect a text provider</Link> to write a new story ({storyPageCount(project.interiorPages)} story pages).</p>}
        {connections.text && !project.consent.processing && (
          <label className="flex gap-3 text-sm">
            <input type="checkbox" className="h-5 w-5 shrink-0" checked={false}
              onChange={() => update((p) => ({ ...p, consent: { ...p.consent, processing: true } }))} />
            <span>I agree that the story details above are sent to my chosen AI provider, under its policies.</span>
          </label>
        )}
        {connections.text && hasWords(project) && (
          <div className="flex flex-wrap items-end gap-2">
            <label className="field">Translate into
              <select className="input" value={language} onChange={(e) => setLanguage(e.target.value)}>
                {LANGUAGES.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
              </select>
            </label>
            <button className="btn" disabled={!!stage || !project.consent.processing || language === project.lang} onClick={() => generate(translate)}>Translate</button>
          </div>
        )}
        <p role="status" className={stage ? "note" : "sr-only"}>{stage && `${stage}…`}</p>
        {error && <p role="alert" className="error">{error}</p>}
      </section>

      <section className="grid gap-3">
        <h3>Review every page</h3>
        <p className="text-sm">{story.filter((p) => p.approved).length} of {story.length} pages approved. Notes under a page are editing suggestions from a simple English style check, not errors.</p>
        {story.map((page, i) => {
          const value = words(page)?.text ?? "";
          const flags = proseFlags(value);
          return (
            <div key={page.id} className="card grid gap-2 !p-3">
              <label className="field">Story page {i + 1}
                <textarea className="input" dir="auto" rows={3} maxLength={1500} value={value} onChange={(e) => setWords(page.id, e.target.value)} />
              </label>
              {flags.length > 0 && <p className="text-sm text-bronze">Consider: {flags.join("; ")}.</p>}
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="h-5 w-5" checked={page.approved}
                  onChange={(e) => update((p) => ({ ...p, pages: p.pages.map((x) => (x.id === page.id ? { ...x, approved: e.target.checked } : x)) }))} />
                Approved
              </label>
            </div>
          );
        })}
      </section>
    </div>
  );
}
