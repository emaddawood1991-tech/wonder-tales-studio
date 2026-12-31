import { describe, expect, it } from "vitest";
import { TEMPLATES } from "../templates/index.ts";
import { addPage, buildPages, deletePage, duplicatePage, interiorOf, movePage, newProject, personalise, sampleStory } from "../features/book/model.ts";
import { projectSchema } from "../features/book/types.ts";
import { parseDraft, writeStory } from "../features/story-engine/pipeline.ts";
import { proseFlags } from "../features/humanizer/rules.ts";
import { pagePrompt, sheetPrompt } from "../features/illustration-engine/prompts.ts";
import { cropRect, effectiveDpi, wrap } from "../features/pdf-export/render.ts";

describe("story library", () => {
  it("has 25 complete, distinct templates, each with a ten-page story", () => {
    expect(TEMPLATES.map((t) => t.number)).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));
    expect(new Set(TEMPLATES.map((t) => t.id)).size).toBe(25);
    for (const t of TEMPLATES) {
      expect(t.story, t.title).toHaveLength(10);
      expect(t.cast.length && t.premise && t.lesson && t.art, t.title).toBeTruthy();
    }
  });

  it("fills every token for every pronoun choice", () => {
    for (const t of TEMPLATES) for (const pronouns of ["she", "he", "they"] as const) {
      for (const line of t.story) expect(personalise(line, "Lina", pronouns)).not.toMatch(/[{}]/);
    }
    expect(personalise("{They} {was} here with {their} hat", "Lina", "she")).toBe("She was here with her hat");
    expect(personalise("{They} {was} here", "Sam", "they")).toBe("They were here");
  });

  it("never uses a present-tense verb form that breaks with they/them", () => {
    for (const t of TEMPLATES) for (const line of t.story) {
      expect(line).not.toMatch(/\{[Tt]hey\} (is|has|does|goes|says|wants|likes)\b/);
      expect(line).not.toContain("{name} {was}");
    }
  });
});

describe("book model", () => {
  const project = newProject("mission-to-the-moon");

  it("builds the right interior count plus two covers for every size", () => {
    for (const interiorPages of [12, 24, 32] as const) {
      const pages = buildPages({ ...project, interiorPages }, []);
      expect(interiorOf(pages)).toHaveLength(interiorPages);
      expect(pages[0].kind).toBe("front");
      expect(pages.at(-1)!.kind).toBe("back");
    }
  });

  it("produces a project that survives export and import validation", () => {
    project.pages = buildPages(project, sampleStory(project));
    expect(projectSchema.safeParse(JSON.parse(JSON.stringify(project))).success).toBe(true);
  });

  it("rejects an imported project that points at a remote image", () => {
    const bad = JSON.parse(JSON.stringify(project));
    bad.sheet.src = "https://tracker.example/pixel.png";
    expect(projectSchema.safeParse(bad).success).toBe(false);
  });

  it("adds, duplicates, moves and deletes without disturbing the covers", () => {
    const start = project.pages;
    expect(addPage(start, 0)).toHaveLength(start.length + 1);
    expect(addPage(start, 99).at(-1)!.kind).toBe("back");
    expect(duplicatePage(start, 0)).toBe(start);
    const copy = duplicatePage(start, 2);
    expect(copy[3].id).not.toBe(copy[2].id);
    expect(copy[3].elements[0].id).not.toBe(copy[2].elements[0].id);
    expect(movePage(start, 2, 3)[3].id).toBe(start[2].id);
    expect(movePage(start, 2, 0)).toBe(start);
    expect(deletePage(start, 0)).toBe(start);
    expect(deletePage(start, 2)).toHaveLength(start.length - 1);
  });
});

describe("story pipeline", () => {
  const project = { ...newProject("little-detective") };
  const draft = JSON.stringify({ title: "T", pages: Array.from({ length: 10 }, (_, i) => ({ text: `Page ${i}`, note: "n" })) });

  it("runs planning, drafting, Humanizer and editing in order", async () => {
    const systems: string[] = [];
    const out = await writeStory(project, async (system) => { systems.push(system); return systems.length === 1 ? "plan" : "```json\n" + draft + "\n```"; }, () => {});
    expect(out.pages).toHaveLength(10);
    expect(systems).toHaveLength(4);
    expect(systems[2]).toContain("Do not stage it");
  });

  it("refuses a wrong page count or a non-JSON reply", () => {
    expect(() => parseDraft(draft, 22)).toThrow(/instead of 22/);
    expect(() => parseDraft("sorry", 10)).toThrow(/format/);
    expect(() => parseDraft('{"title": "x", ', 10)).toThrow();
  });

  it("flags staged prose and leaves plain prose alone", () => {
    expect(proseFlags("It was not just a hat, but a promise.")).not.toEqual([]);
    expect(proseFlags("She put the hat on the cat. The cat left.")).toEqual([]);
  });

  it("builds illustration prompts that forbid lettering and carry the character", () => {
    const p = { ...project, pages: buildPages(project, sampleStory(project)), character: { ...project.character, hair: "short black curls" } };
    for (const prompt of [sheetPrompt(p), pagePrompt(p, 3, { camera: "low angle" })]) {
      expect(prompt).toContain("short black curls");
      expect(prompt).toContain("No text");
    }
    expect(pagePrompt(p, 3, { camera: "low angle" })).toContain("camera: low angle");
  });
});

describe("layout maths", () => {
  it("wraps by measured width and keeps paragraphs", () => {
    expect(wrap((s) => s.length, "aa bb cc\ndd", 5)).toEqual(["aa bb", "cc", "dd"]);
  });
  it("cover-crops and reports print resolution", () => {
    const c = cropRect({ width: 1024, height: 1024 }, { zoom: 1, panX: 0, panY: 0 }, 800, 400);
    expect(c).toMatchObject({ sw: 1024, sh: 512, sx: 0, sy: 256 });
    expect(effectiveDpi(1024, 1)).toBe(128);
    expect(effectiveDpi(2400, 1)).toBe(300);
  });
});
