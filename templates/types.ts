export type Scene =
  | "city" | "jungle" | "space" | "castle" | "town" | "sea" | "sky" | "track"
  | "workshop" | "underwater" | "field" | "night" | "garden" | "meadow"
  | "forest" | "snow" | "rainbow" | "stage";

export interface StoryTemplate {
  id: string;
  number: number;
  title: string;
  collection: "Adventure and discovery" | "Magic and imagination";
  ages: string;
  premise: string;
  hero: string;
  cast: string[];
  setting: string;
  journey: string;
  lesson: string;
  structure: string;
  art: string;
  /** background, mid-ground, accent */
  palette: [string, string, string];
  scene: Scene;
  /** Ten original story pages. Tokens: {name} {they} {them} {their} {was}, capitalised variants allowed. */
  story: string[];
}
