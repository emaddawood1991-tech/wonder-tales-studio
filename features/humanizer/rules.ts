/**
 * Editorial rules for the refinement stage, adapted for children's fiction from the
 * project owner's "Humanizer" skill (see docs/skills.md). Used in two places: as
 * instructions to the text model, and as a local check shown next to each page.
 * The purpose is better prose, not hiding that AI helped write it.
 */
export const HUMANIZER_PROMPT = `Revise for a real child and the adult reading aloud.
- Keep every event, name, place and fact. Keep the writer's voice and humour.
- Say what happens. Do not stage it: no "not just X but Y", no announcing what is coming, no one-line moral after a scene.
- Cut sayings that only sound deep ("sometimes the bravest thing...", "magic was inside all along").
- Do not default to groups of three. Do not open neighbouring sentences the same way.
- Prefer plain verbs and concrete objects to praise words (magical, wondrous, breathtaking, tapestry, testament).
- Dialogue should sound like that character, including hesitations and odd remarks.
- Vary sentence length because the moment needs it, not as a pattern.
- If a page already reads well, leave it alone.`;

const CHECKS: [RegExp, string][] = [
  [/\bnot (just|only)\b[^.!?]*\bbut\b/i, "“Not just X, but Y” construction"],
  [/\b(little did|and so it was|what \w+ didn't know)\b/i, "Stock run-up phrase"],
  [/\b(tapestry|testament|delve|breathtaking|wondrous|whimsical|enchanting journey|beacon|vibrant)\b/i, "Stock AI or sales word"],
  [/\b(learned that|learnt that|the true (magic|treasure|meaning)|all along|remember that)\b/i, "Spelled-out moral"],
  [/\b(suddenly)\b[^]*\bsuddenly\b/i, "“Suddenly” used twice"],
  [/—[^—]*—/, "Paired dashes"],
];

export function proseFlags(value: string): string[] {
  const flags = CHECKS.filter(([re]) => re.test(value)).map(([, label]) => label);
  const openings = value.split(/(?<=[.!?”])\s+/).map((s) => s.split(" ")[0]?.toLowerCase()).filter(Boolean);
  if (openings.some((w, i) => i > 1 && w === openings[i - 1] && w === openings[i - 2])) {
    flags.push("Three sentences in a row start the same way");
  }
  return flags;
}
