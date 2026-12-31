import { adventureA } from "./adventure-a.ts";
import { adventureB } from "./adventure-b.ts";
import { magicStories } from "./magic.ts";

export type { StoryTemplate, Scene } from "./types.ts";

export const TEMPLATES = [...adventureA, ...adventureB, ...magicStories];

export const coverFor = (n: number) => `/covers/${String(n).padStart(2, "0")}.webp`;
export const findTemplate = (id: string | null | undefined) => TEMPLATES.find((t) => t.id === id);
