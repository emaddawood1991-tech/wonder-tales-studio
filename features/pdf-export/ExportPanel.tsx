"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PROFILES, allPngZip, buildPdf, checkBook, download, pageIndexes, pagePng, type Issue, type Part, type Profile } from "./export.ts";
import { PageCanvas } from "@/components/shared";
import type { Project } from "../book/types.ts";

export function ExportPanel({ project }: { project: Project }) {
  const [profileId, setProfileId] = useState<keyof typeof PROFILES>("digital");
  const [bleed, setBleed] = useState(5);
  const [part, setPart] = useState<Part>("book");
  const [pageNo, setPageNo] = useState(1);
  const [issues, setIssues] = useState<Issue[] | null>(null);
  const [preview, setPreview] = useState<{ url: string; blob: Blob; name: string; key: string } | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const profile: Profile = profileId === "custom" ? { ...PROFILES.custom, bleedMm: bleed } : PROFILES[profileId];
  const key = `${profileId}-${bleed}-${part}`;

  useEffect(() => { checkBook(project).then(setIssues).catch((e: Error) => setError(e.message)); }, [project]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url); }, [preview]);

  async function task(label: string, work: () => Promise<void>) {
    setBusy(label);
    setError("");
    try {
      await work();
    } catch (e) {
      setError((e as Error).message || "The export failed. Try a lower DPI or close other tabs.");
    }
    setBusy("");
  }

  const progress = (label: string) => (done: number, total: number) => setBusy(`${label}: page ${Math.min(done + 1, total)} of ${total}`);

  const makePdf = () => task("Preparing PDF", async () => {
    const blob = await buildPdf(project, part, profile, progress("Preparing PDF"));
    setPreview({ url: URL.createObjectURL(blob), blob, key, name: `${project.title} - ${part} - ${profile.dpi}dpi.pdf` });
  });

  const errors = issues?.filter((i) => i.level === "error").length ?? 0;

  return (
    <div className="wrap py-8">
      <h1>Export</h1>
      <p className="mt-2">{project.title} · <Link className="link" href={`/editor?id=${project.id}`}>Back to the editor</Link></p>

      <section className="card mt-5" aria-labelledby="checks">
        <h2 id="checks">Print checks</h2>
        {!issues ? <p>Checking every page…</p> : issues.length === 0 ? <p>No problems found.</p> : (
          <>
            <p>{errors} {errors === 1 ? "error" : "errors"}, {issues.length - errors} warnings.</p>
            <ul className="mt-2 max-h-56 list-disc overflow-auto ps-5 text-sm">
              {issues.map((i, n) => (
                <li key={n}>
                  <strong>{i.level === "error" ? "Error" : "Warning"}</strong>
                  {i.page !== null && <> on <Link className="link" href={`/editor?id=${project.id}&page=${i.page}`}>sheet {i.page + 1}</Link></>}: {i.message}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="card mt-4 grid gap-3 md:grid-cols-2">
        <label className="field">Print profile
          <select className="input" value={profileId} onChange={(e) => setProfileId(e.target.value as keyof typeof PROFILES)}>
            {Object.entries(PROFILES).map(([id, p]) => <option key={id} value={id}>{p.label}</option>)}
          </select>
        </label>
        <label className="field">What to include
          <select className="input" value={part} onChange={(e) => setPart(e.target.value as Part)}>
            <option value="book">Whole book, front cover to back cover</option>
            <option value="interior">Interior pages only</option>
            <option value="cover">Covers only (front and back as two pages)</option>
          </select>
        </label>
        {profileId === "custom" && (
          <label className="field">Bleed (mm)
            <input className="input" type="number" min={0} max={10} step={0.1} value={bleed} onChange={(e) => setBleed(Math.min(10, Math.max(0, Number(e.target.value) || 0)))} />
          </label>
        )}
        <p className="note md:col-span-2">These profiles are not certified for Amazon KDP or any other printer, and they do not build a spine or wrap-around cover. Check the files against your printer&apos;s specification before ordering. Pages are embedded as images, so text in the PDF cannot be selected or read by screen readers.</p>
        <div className="flex flex-wrap gap-2 md:col-span-2">
          <button className="btn btn-primary" disabled={!!busy} onClick={makePdf}>Preview PDF ({pageIndexes(project, part).length} pages)</button>
          {preview?.key === key && <button className="btn" disabled={!!busy} onClick={() => download(preview.blob, preview.name)}>Download PDF ({(preview.blob.size / 1e6).toFixed(1)} MB)</button>}
        </div>
        <p role="status" className={busy ? "note md:col-span-2" : "sr-only"}>{busy}</p>
        {error && <p role="alert" className="error md:col-span-2">{error}</p>}
        {preview?.key === key && (
          <div className="md:col-span-2">
            <iframe title="PDF preview" src={preview.url} className="h-[70vh] w-full rounded-lg border border-rule" />
            <p className="mt-1 text-sm">If your browser cannot show PDFs here, <a className="link" href={preview.url} target="_blank" rel="noreferrer">open the preview in a new tab</a>.</p>
          </div>
        )}
      </section>

      <section className="card mt-4 grid gap-3">
        <h2>Images and project file</h2>
        <div className="flex flex-wrap items-end gap-2">
          <label className="field">Sheet number
            <input className="input !w-28" type="number" min={1} max={project.pages.length} value={pageNo} onChange={(e) => setPageNo(Math.min(project.pages.length, Math.max(1, Number(e.target.value) || 1)))} />
          </label>
          <button className="btn" disabled={!!busy} onClick={() => task("Preparing PNG", async () => download(await pagePng(project, pageNo - 1), `${project.title} - ${pageNo}.png`))}>Download PNG (2400 px)</button>
          <button className="btn" disabled={!!busy} onClick={() => task("Preparing PNGs", async () => download(await allPngZip(project, progress("Preparing PNGs")), `${project.title} - pages.zip`))}>All pages as PNG (zip)</button>
          <button className="btn" onClick={() => download(new Blob([JSON.stringify(project)], { type: "application/json" }), `${project.title}.wondertales.json`)}>Full project file</button>
        </div>
        <p className="text-sm">The project file contains everything, including any photographs you added. Share it only with people you trust.</p>
        <div className="w-40"><PageCanvas project={project} index={pageNo - 1} size={320} label={`Preview of sheet ${pageNo}`} /></div>
      </section>
    </div>
  );
}
