import { z } from "zod";

export const LANGUAGES = [
  { id: "en", label: "English", rtl: false },
  { id: "ar", label: "العربية", rtl: true },
  { id: "fr", label: "Français", rtl: false },
  { id: "de", label: "Deutsch", rtl: false },
  { id: "es", label: "Español", rtl: false },
  { id: "ru", label: "Русский", rtl: false },
] as const;

export const PAGE_COUNTS = [12, 24, 32] as const;

// Geometry is stored as fractions of the trimmed 8 × 8 in page.
const box = { id: z.string(), x: z.number(), y: z.number(), w: z.number(), h: z.number() };

// Only embedded or same-origin images: an imported project file must never make the browser call a third party.
const imageSrc = z.string().regex(/^(data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+|\/covers\/\d\d\.webp)$/);

export const imageElement = z.object({
  ...box,
  type: z.literal("image"),
  src: imageSrc,
  zoom: z.number().min(1).max(4),
  /** pan inside the frame, -1..1 */
  panX: z.number().min(-1).max(1),
  panY: z.number().min(-1).max(1),
});

export const textElement = z.object({
  ...box,
  type: z.literal("text"),
  text: z.string().max(4000),
  /** points on the 8 in page */
  size: z.number().min(6).max(96),
  font: z.enum(["serif", "rounded", "display"]),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  align: z.enum(["start", "center", "end"]),
  panel: z.boolean(),
  bold: z.boolean(),
});

export const pageSchema = z.object({
  id: z.string(),
  kind: z.enum(["front", "title", "story", "end", "back"]),
  bg: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  scene: z.string(),
  elements: z.array(z.union([imageElement, textElement])).max(40),
  approved: z.boolean(),
  illustrationNote: z.string().max(2000),
});

export const projectSchema = z.object({
  version: z.literal(1),
  id: z.string(),
  title: z.string().max(200),
  createdAt: z.number(),
  updatedAt: z.number(),
  templateId: z.string().nullable(),
  lang: z.enum(["en", "ar", "fr", "de", "es", "ru"]),
  style: z.string(),
  interiorPages: z.union([z.literal(12), z.literal(24), z.literal(32)]),
  margin: z.number().min(0.03).max(0.2),
  pageNumbers: z.boolean(),
  palette: z.tuple([z.string(), z.string(), z.string()]),
  child: z.object({
    name: z.string().max(40),
    age: z.string().max(10),
    pronouns: z.enum(["she", "he", "they"]),
    colors: z.string().max(200),
    animals: z.string().max(200),
    interests: z.string().max(300),
    family: z.string().max(500),
    dedication: z.string().max(400),
    instructions: z.string().max(1000),
  }),
  cast: z.array(z.object({ name: z.string().max(40), role: z.string().max(60), look: z.string().max(300) })).max(8),
  character: z.object({
    face: z.string(), hair: z.string(), eyes: z.string(), skin: z.string(), age: z.string(),
    clothing: z.string(), accessories: z.string(), proportions: z.string(), expressions: z.string(),
  }),
  photos: z.array(imageSrc).max(3),
  sheet: z.object({ src: imageSrc.nullable(), approved: z.boolean() }),
  consent: z.object({ guardian: z.boolean(), processing: z.boolean() }),
  pages: z.array(pageSchema).min(1).max(40),
});

export type Project = z.infer<typeof projectSchema>;
export type Page = z.infer<typeof pageSchema>;
export type ImageElement = z.infer<typeof imageElement>;
export type TextElement = z.infer<typeof textElement>;
export type Element = ImageElement | TextElement;
export type Lang = Project["lang"];

export const isRtl = (lang: Lang) => LANGUAGES.find((l) => l.id === lang)!.rtl;
