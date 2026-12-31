import { findTemplate } from "../../templates/index.ts";
import type { Project } from "../book/types.ts";

export const STYLES = [
  ["cinematic3d", "Cinematic 3D storybook", "soft global illumination, rounded sculpted forms, shallow depth of field"],
  ["watercolor", "Hand-painted watercolor", "transparent washes on cold-press paper, soft edges, visible granulation"],
  ["gouache", "Traditional gouache", "opaque matte paint, flat confident shapes, dry-brush texture"],
  ["classic", "Classic children's book", "fine ink line with warm muted washes, mid-century picture-book composition"],
  ["pencil", "Colored pencil", "layered coloured pencil strokes, paper tooth showing through"],
  ["fantasy", "Magical fantasy", "luminous atmosphere, rich painted detail, gentle glows"],
  ["pastel", "Soft pastel", "chalky pastel, pale harmonious colours, airy negative space"],
  ["adventure", "Cinematic adventure", "dramatic directional light, strong silhouettes, wide painted vistas"],
  ["papercut", "Paper-cut illustration", "layered cut paper, crisp edges, soft drop shadows between layers"],
  ["realistic", "Realistic storybook illustration", "naturalistic proportions and light, painterly finish"],
] as const;

export const CONTROLS = {
  lighting: ["follow the story", "morning light", "golden hour", "moonlight", "overcast and soft", "warm lamplight"],
  camera: ["follow the story", "eye level", "low angle", "bird's-eye view", "close-up", "wide shot"],
  composition: ["follow the story", "hero centred", "hero on the left", "hero on the right", "small figure in a large setting"],
  expression: ["follow the story", "happy", "surprised", "curious", "worried", "calm"],
} as const;

export type Controls = Partial<Record<keyof typeof CONTROLS, string>>;

export function identity(p: Project): string {
  const c = p.character;
  const parts = [
    `Main character: ${p.child.name || "the child"}, a child aged ${c.age || p.child.age}`,
    c.face && `face: ${c.face}`, c.hair && `hair: ${c.hair}`, c.eyes && `eyes: ${c.eyes}`, c.skin && `skin tone: ${c.skin}`,
    c.proportions && `proportions: ${c.proportions}`, c.clothing && `clothing: ${c.clothing}`,
    c.accessories && `accessories: ${c.accessories}`, c.expressions && `typical expressions: ${c.expressions}`,
    ...p.cast.map((m) => `${m.role} ${m.name}: ${m.look}`),
  ];
  return parts.filter(Boolean).join("; ");
}

export function styleText(id: string): string {
  const s = STYLES.find((x) => x[0] === id) ?? STYLES[1];
  return `${s[1]} (${s[2]})`;
}

const RULES = "Original illustration. No text, letters, numbers, logos, watermarks or speech bubbles anywhere in the image. Child-friendly, fully clothed, no existing copyrighted characters.";

export function sheetPrompt(p: Project): string {
  return `Character reference sheet on a plain cream background for a picture book, ${styleText(p.style)}. Show the same child six times: front view, side view, three-quarter view, full body, happy face, surprised face. ${identity(p)}. ${p.photos.length ? "Base the face, hair and colouring on the attached photographs, drawn as an illustration and not as a photograph. " : ""}${RULES}`;
}

export function pagePrompt(p: Project, index: number, controls: Controls = {}): string {
  const current = p.pages[index];
  const words = current.elements.filter((e) => e.type === "text").map((e) => e.text).join(" ");
  const previous = p.pages[index - 1];
  const t = findTemplate(p.templateId);
  const extra = Object.entries(controls).filter(([, v]) => v && v !== "follow the story").map(([k, v]) => `${k}: ${v}`).join(", ");
  return [
    `Picture-book illustration, square, ${styleText(p.style)}.`,
    current.kind === "front" ? `Front cover art for "${p.title}". Leave calm space at the top for the title.` : `Scene: ${current.illustrationNote || words}`,
    `Story text on this page (for meaning only, do not draw it): ${words}`,
    previous?.illustrationNote && `Previous page showed: ${previous.illustrationNote}. Keep the same place, time of day and clothing unless the story moves on.`,
    t && `Setting: ${t.setting}. Art direction: ${t.art}.`,
    p.child.colors && `Colour accents: ${p.child.colors}.`,
    extra && `Direction: ${extra}.`,
    identity(p) + ".",
    p.sheet.approved ? "Match the character in the attached reference sheet exactly: same face, hair, clothing and proportions." : "",
    RULES,
  ].filter(Boolean).join("\n");
}
