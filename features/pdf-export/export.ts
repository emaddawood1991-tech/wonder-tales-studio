import { PDFDocument } from "pdf-lib";
import { zipSync } from "fflate";
import { PAGE_IN, hasArtwork, renderPage } from "./render.ts";
import { interiorOf } from "../book/model.ts";
import type { Project } from "../book/types.ts";

/**
 * Export profiles. These are generic settings, not a statement that any printer
 * will accept the files: check the printer's own specification first.
 */
export const PROFILES = {
  digital: { label: "Digital PDF (150 DPI, no bleed)", dpi: 150, bleedMm: 0, quality: 0.86 },
  print: { label: "Print PDF (300 DPI, 3.175 mm bleed)", dpi: 300, bleedMm: 3.175, quality: 0.93 },
  printNoBleed: { label: "Print PDF (300 DPI, no bleed)", dpi: 300, bleedMm: 0, quality: 0.93 },
  custom: { label: "Custom bleed (300 DPI)", dpi: 300, bleedMm: 5, quality: 0.93 },
} as const;

export type Profile = { dpi: number; bleedMm: number; quality: number };
export type Part = "book" | "interior" | "cover";

export const pageIndexes = (p: Project, part: Part): number[] =>
  p.pages.map((_, i) => i).filter((i) => {
    const cover = p.pages[i].kind === "front" || p.pages[i].kind === "back";
    return part === "book" || (part === "cover" ? cover : !cover);
  });

const blobOf = (canvas: HTMLCanvasElement, type: string, quality?: number) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("The browser could not create the image. Try a lower DPI."))), type, quality));

export async function buildPdf(project: Project, part: Part, profile: Profile, onProgress: (done: number, total: number) => void): Promise<Blob> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(project.title);
  pdf.setCreator("Wonder Tales Studio");
  const trim = PAGE_IN * 72;
  const bleedPt = (profile.bleedMm / 25.4) * 72;
  const media = trim + bleedPt * 2;
  const canvas = document.createElement("canvas");
  const list = pageIndexes(project, part);
  for (let n = 0; n < list.length; n++) {
    onProgress(n, list.length);
    await renderPage(canvas, project, list[n], PAGE_IN * profile.dpi, (profile.bleedMm / 25.4) * profile.dpi);
    const jpg = await pdf.embedJpg(await (await blobOf(canvas, "image/jpeg", profile.quality)).arrayBuffer());
    const page = pdf.addPage([media, media]);
    page.drawImage(jpg, { x: 0, y: 0, width: media, height: media });
    page.setTrimBox(bleedPt, bleedPt, trim, trim);
    page.setBleedBox(0, 0, media, media);
  }
  onProgress(list.length, list.length);
  return new Blob([(await pdf.save()) as BlobPart], { type: "application/pdf" });
}

export async function pagePng(project: Project, index: number, dpi = 300): Promise<Blob> {
  const canvas = document.createElement("canvas");
  await renderPage(canvas, project, index, PAGE_IN * dpi);
  return blobOf(canvas, "image/png");
}

export async function allPngZip(project: Project, onProgress: (done: number, total: number) => void): Promise<Blob> {
  const files: Record<string, Uint8Array> = {};
  for (let i = 0; i < project.pages.length; i++) {
    onProgress(i, project.pages.length);
    files[`${String(i + 1).padStart(2, "0")}-${project.pages[i].kind}.png`] = new Uint8Array(await (await pagePng(project, i)).arrayBuffer());
  }
  return new Blob([zipSync(files, { level: 0 }) as BlobPart], { type: "application/zip" });
}

export interface Issue {
  level: "error" | "warning";
  page: number | null;
  message: string;
}

/** Print-quality checks run on a small render; DPI values do not depend on render size. */
export async function checkBook(project: Project): Promise<Issue[]> {
  const issues: Issue[] = [];
  const interior = interiorOf(project.pages).length;
  if (interior !== project.interiorPages) {
    issues.push({ level: "error", page: null, message: `The interior has ${interior} pages but the book is set to ${project.interiorPages}. Add or delete pages, or change the page count.` });
  }
  const canvas = document.createElement("canvas");
  for (let i = 0; i < project.pages.length; i++) {
    const page = project.pages[i];
    const { overflow, lowRes } = await renderPage(canvas, project, i, 600);
    if (overflow.length) issues.push({ level: "error", page: i, message: "Text does not fit its box." });
    for (const low of lowRes) issues.push({ level: "warning", page: i, message: `Artwork prints at about ${low.dpi} DPI, below 300.` });
    if (!hasArtwork(page) && (page.kind === "story" || page.kind === "front")) {
      issues.push({ level: "warning", page: i, message: "No illustration yet. The plain scenery backdrop will be printed." });
    }
    if (page.kind === "story" && !page.elements.some((e) => e.type === "text" && e.text.trim()) ) {
      issues.push({ level: "error", page: i, message: "This story page has no words." });
    }
    for (const el of page.elements) {
      const m = project.margin - 0.005;
      if (el.type === "text" && (el.x < m || el.y < m || el.x + el.w > 1 - m || el.y + el.h > 1 - m)) {
        issues.push({ level: "warning", page: i, message: "A text box crosses the safe margin." });
      }
    }
  }
  return issues;
}

export function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename.replace(/[\\/:*?"<>|]+/g, "-");
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
