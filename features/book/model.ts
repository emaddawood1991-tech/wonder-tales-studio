import { findTemplate, coverFor, type StoryTemplate } from "../../templates/index.ts";
import type { Page, Project, TextElement, ImageElement, Element } from "./types.ts";

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const text = (value: string, over: Partial<TextElement> = {}): TextElement => ({
  id: uid(), type: "text", text: value, x: 0.08, y: 0.72, w: 0.84, h: 0.2,
  size: 17, font: "serif", color: "#241a3f", align: "center", panel: false, bold: false, ...over,
});

export const image = (src: string, over: Partial<ImageElement> = {}): ImageElement => ({
  id: uid(), type: "image", src, x: 0, y: 0, w: 1, h: 0.68, zoom: 1, panX: 0, panY: 0, ...over,
});

const PRONOUNS = {
  she: { they: "she", them: "her", their: "her", was: "was" },
  he: { they: "he", them: "him", their: "his", was: "was" },
  they: { they: "they", them: "them", their: "their", was: "were" },
} as const;

export function personalise(line: string, name: string, pronouns: keyof typeof PRONOUNS): string {
  const p = PRONOUNS[pronouns];
  return line.replace(/\{(\w+)\}/g, (match, key: string) => {
    if (key === "name") return name || "Robin";
    const word = p[key.toLowerCase() as keyof typeof p];
    if (!word) return match;
    return key[0] === key[0].toUpperCase() ? word[0].toUpperCase() + word.slice(1) : word;
  });
}

export const page = (kind: Page["kind"], elements: Element[], scene = "", note = "", bg = "#fbf7ee"): Page => ({
  id: uid(), kind, bg, scene, elements, approved: false, illustrationNote: note,
});

export const storyPage = (words: string, scene: string, note = ""): Page => page("story", [text(words)], scene, note);

export const storyPageCount = (interior: number) => interior - 2;

/** Front cover, title page, story pages, end page, back cover. */
export function buildPages(p: Pick<Project, "title" | "child" | "interiorPages" | "templateId">, story: { text: string; note: string }[]): Page[] {
  const template: StoryTemplate | undefined = findTemplate(p.templateId);
  const scene = template?.scene ?? "meadow";
  const count = storyPageCount(p.interiorPages);
  const beats = Array.from({ length: count }, (_, i) => story[i] ?? { text: "", note: "" });
  const cover = template
    ? [image(coverFor(template.number), { x: 0, y: 0, w: 1, h: 1 })]
    : [];
  return [
    page("front", [
      ...cover,
      text(p.title, { y: 0.05, h: 0.2, size: 38, font: "display", bold: true, panel: true }),
    ], scene),
    page("title", [
      text(p.title, { y: 0.24, h: 0.2, size: 28, font: "display" }),
      text(p.child.dedication || `A story for ${p.child.name || "you"}`, { y: 0.55, h: 0.2, size: 15 }),
    ]),
    ...beats.map((b) => storyPage(b.text, scene, b.note)),
    page("end", [text("The End", { y: 0.74, h: 0.14, size: 30, font: "display" })], scene),
    page("back", [
      text(template?.premise ?? "", { y: 0.3, h: 0.3, size: 16 }),
      text("Wonder Tales · Dawoud Labs", { y: 0.86, h: 0.07, size: 11 }),
    ]),
  ];
}

export function newProject(templateId: string | null): Project {
  const t = findTemplate(templateId);
  const base: Project = {
    version: 1, id: uid(), title: t?.title ?? "My story", createdAt: Date.now(), updatedAt: Date.now(),
    templateId: t?.id ?? null, lang: "en", style: "watercolor", interiorPages: 12, margin: 0.07, pageNumbers: true,
    palette: t?.palette ?? ["#cdb4db", "#6d597a", "#e9c46a"],
    child: { name: "", age: "5", pronouns: "they", colors: "", animals: "", interests: "", family: "", dedication: "", instructions: "" },
    cast: [],
    character: { face: "", hair: "", eyes: "", skin: "", age: "", clothing: "", accessories: "", proportions: "", expressions: "" },
    photos: [], sheet: { src: null, approved: false }, consent: { guardian: false, processing: false },
    pages: [],
  };
  base.pages = buildPages(base, []);
  return base;
}

/** The offline sample story for a template. Only the 10-page (12-page interior) English story is authored. */
export function sampleStory(p: Project): { text: string; note: string }[] {
  const t = findTemplate(p.templateId);
  if (!t) return [];
  return t.story.map((line) => {
    const words = personalise(line, p.child.name, p.child.pronouns);
    return { text: words, note: words };
  });
}

// Page operations. Covers stay first and last.
const movable = (p: Page) => p.kind !== "front" && p.kind !== "back";

export function addPage(pages: Page[], afterIndex: number): Page[] {
  const at = Math.min(Math.max(afterIndex + 1, 1), pages.length - 1);
  const next = [...pages];
  next.splice(at, 0, storyPage("", pages[at - 1].scene));
  return next;
}

export function duplicatePage(pages: Page[], index: number): Page[] {
  const source = pages[index];
  if (!source || !movable(source)) return pages;
  const copy: Page = { ...source, id: uid(), approved: false, elements: source.elements.map((e) => ({ ...e, id: uid() })) };
  const next = [...pages];
  next.splice(index + 1, 0, copy);
  return next;
}

export function deletePage(pages: Page[], index: number): Page[] {
  if (!pages[index] || !movable(pages[index]) || pages.length <= 3) return pages;
  return pages.filter((_, i) => i !== index);
}

export function movePage(pages: Page[], from: number, to: number): Page[] {
  if (!pages[from] || !pages[to] || !movable(pages[from]) || !movable(pages[to]) || from === to) return pages;
  const next = [...pages];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export const interiorOf = (pages: Page[]) => pages.filter(movable);
