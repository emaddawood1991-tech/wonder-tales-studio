/**
 * AI writing, AI pictures and photo upload send children's details to third parties.
 * They stay off unless a deployment opts in, after its own legal review.
 */
export const AI_ENABLED = process.env.NEXT_PUBLIC_ENABLE_AI === "true";
