import { drawScenery } from "../illustration-engine/scenery.ts";
import { isRtl, type Element, type ImageElement, type Page, type Project, type TextElement } from "../book/types.ts";

/**
 * One renderer for the editor, previews, PNG and PDF, so what is seen is what prints.
 * The browser's own text engine shapes Arabic and handles mixed-direction text.
 */
export const PAGE_IN = 8;

const FONTS = {
  serif: '"Lora", "Noto Naskh Arabic", Georgia, serif',
  rounded: '"Nunito", "Noto Naskh Arabic", system-ui, sans-serif',
  display: '"Fraunces", "Lora", "Noto Naskh Arabic", Georgia, serif',
};

export async function loadFonts(sample: string) {
  await Promise.all(Object.values(FONTS).flatMap((f) => [
    document.fonts.load(`400 24px ${f}`, sample || "A"),
    document.fonts.load(`700 24px ${f}`, sample || "A"),
  ]));
}

const cache = new Map<string, Promise<HTMLImageElement>>();
export function loadImage(src: string): Promise<HTMLImageElement> {
  let found = cache.get(src);
  if (!found) {
    found = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("An image on this page could not be read."));
      img.src = src;
    });
    found.catch(() => cache.delete(src));
    if (cache.size > 80) cache.clear();
    cache.set(src, found);
  }
  return found;
}

/** Source rectangle for cover-fit with zoom and pan. */
export function cropRect(img: { width: number; height: number }, el: Pick<ImageElement, "zoom" | "panX" | "panY">, boxW: number, boxH: number) {
  const scale = Math.max(boxW / img.width, boxH / img.height) * el.zoom;
  const sw = boxW / scale;
  const sh = boxH / scale;
  return { sx: ((img.width - sw) / 2) * (1 + el.panX), sy: ((img.height - sh) / 2) * (1 + el.panY), sw, sh };
}

export const effectiveDpi = (sourcePixels: number, boxFraction: number) => Math.round(sourcePixels / (boxFraction * PAGE_IN));

export function wrap(measure: (s: string) => number, value: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of value.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(next) > maxWidth) { lines.push(line); line = word; }
      else line = next;
    }
    lines.push(line);
  }
  return lines;
}

function drawText(ctx: CanvasRenderingContext2D, el: TextElement, size: number, rtl: boolean): boolean {
  const px = (el.size / 72) * (size / PAGE_IN);
  ctx.font = `${el.bold ? 700 : 400} ${px}px ${FONTS[el.font]}`;
  ctx.direction = rtl ? "rtl" : "ltr";
  const pad = px * 0.45;
  const x = el.x * size, y = el.y * size, w = el.w * size, h = el.h * size;
  const lines = wrap((s) => ctx.measureText(s).width, el.text, w - pad * 2);
  const lineHeight = px * (rtl ? 1.75 : 1.4);
  const total = lines.length * lineHeight;
  const top = y + Math.max(0, (h - total) / 2);
  if (el.panel && el.text) {
    ctx.save(); ctx.globalAlpha = 0.86; ctx.fillStyle = "#fbf7ee"; ctx.beginPath();
    ctx.roundRect(x, top - pad / 2, w, total + pad, px * 0.6); ctx.fill(); ctx.restore();
  }
  ctx.fillStyle = el.color;
  ctx.textBaseline = "middle";
  const left = rtl ? el.align === "end" : el.align === "start";
  const right = rtl ? el.align === "start" : el.align === "end";
  ctx.textAlign = left ? "left" : right ? "right" : "center";
  const tx = left ? x + pad : right ? x + w - pad : x + w / 2;
  lines.forEach((line, i) => ctx.fillText(line, tx, top + lineHeight * (i + 0.5)));
  return total > h + 1 || lines.some((l) => ctx.measureText(l).width > w);
}

export interface RenderResult {
  overflow: string[];
  lowRes: { id: string; dpi: number }[];
}

export const hasArtwork = (page: Page) => page.elements.some((e) => e.type === "image");

/**
 * Draws a page onto a square canvas. `size` is the trimmed page in pixels and
 * `bleed` the extra pixels on each side.
 */
export async function renderPage(canvas: HTMLCanvasElement, project: Project, index: number, size: number, bleed = 0): Promise<RenderResult> {
  const page = project.pages[index];
  const full = Math.round(size + bleed * 2);
  await loadFonts(page.elements.map((e) => (e.type === "text" ? e.text : "")).join(" "));
  const images = await Promise.all(page.elements.map((e) => (e.type === "image" ? loadImage(e.src) : null)));

  canvas.width = full;
  canvas.height = full;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = page.bg;
  ctx.fillRect(0, 0, full, full);
  ctx.translate(bleed, bleed);

  if (!hasArtwork(page) && page.scene) {
    ctx.save();
    ctx.translate(-bleed, -bleed);
    const art = page.kind === "story" || page.kind === "end" ? 0.68 : 1;
    const artH = art === 1 ? full : bleed + size * art;
    ctx.beginPath(); ctx.rect(0, 0, full, artH); ctx.clip();
    drawScenery(ctx, page.scene as never, project.palette, index + 1, full, artH);
    ctx.restore();
  }

  const result: RenderResult = { overflow: [], lowRes: [] };
  const rtl = isRtl(project.lang);
  page.elements.forEach((el: Element, i) => {
    if (el.type === "text") {
      if (drawText(ctx, el, size, rtl)) result.overflow.push(el.id);
      return;
    }
    const img = images[i]!;
    // Artwork touching an edge extends into the bleed.
    const x0 = el.x <= 0.001 ? -bleed : el.x * size;
    const y0 = el.y <= 0.001 ? -bleed : el.y * size;
    const x1 = el.x + el.w >= 0.999 ? size + bleed : (el.x + el.w) * size;
    const y1 = el.y + el.h >= 0.999 ? size + bleed : (el.y + el.h) * size;
    const c = cropRect(img, el, x1 - x0, y1 - y0);
    ctx.drawImage(img, c.sx, c.sy, c.sw, c.sh, x0, y0, x1 - x0, y1 - y0);
    const dpi = effectiveDpi(c.sw, (x1 - x0) / size);
    if (dpi < 250) result.lowRes.push({ id: el.id, dpi });
  });

  const number = project.pages.slice(0, index + 1).filter((p) => p.kind !== "front" && p.kind !== "back").length;
  if (project.pageNumbers && page.kind === "story") {
    ctx.font = `400 ${size * 0.022}px ${FONTS.serif}`;
    ctx.fillStyle = "#4a3f66";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(number), size / 2, size * (1 - project.margin / 2));
  }
  return result;
}
