import type { Metadata } from "next";
import { Contact, operator } from "@/components/contact";
import { AI_ENABLED } from "@/features/flags";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Privacy() {
  return (
    <div className="wrap prose-page py-8">
      <h1>Privacy policy</h1>
      <p>Last updated 31 December 2026. This describes what the app does; it has not been reviewed by a lawyer.</p>
      <h2>Who runs this site</h2>
      <p>{operator()} publishes Wonder Tales Studio. Contact: <Contact />.</p>
      <h2>What stays on your device</h2>
      <p>Your books, the child&apos;s details, photographs and pictures are stored in your browser (IndexedDB). We have no accounts, no database and no gallery, and we do not receive copies for storage.</p>
      <p>API keys are kept in the open tab&apos;s memory only and are forgotten when you reload or close it.</p>
      <h2>Hosting</h2>
      <p>The hosting company (Vercel) processes connection data such as your IP address to deliver the site and keep it secure, under its own policy.</p>
      <h2>What leaves your device, and when</h2>
      {!AI_ENABLED && <p><strong>On this site, AI features and reference-photo upload for character drawing are switched off.</strong> Pictures you add in the editor or open with a saved project stay in your browser. Nothing you type or add is sent to us or to an AI provider. The rest of this section applies only to a copy of the app that has AI switched on.</p>}
      <p>Only when you press a button that uses AI. Your request passes through our server to the provider you chose (OpenAI, Google or Anthropic):</p>
      <ul>
        <li>Testing a connection sends your API key.</li>
        <li>Writing or translating a story sends your key, the story details (first name, age, pronouns, favourites, family and character notes, instructions) and the story text.</li>
        <li>Drawing sends your key, the picture description, the character profile and, if you added them, the reference photographs and character sheet.</li>
      </ul>
      <p>Our server does not save or log these. The AI provider processes and may retain what it receives under its own terms; read them before sending a child&apos;s photograph. We do not use your content to train models.</p>
      <h2>Cookies and tracking</h2>
      <p>The app sets no cookies and uses no analytics or advertising trackers. If you press “Pause motion”, that choice is remembered in your browser. A service worker caches the app&apos;s own files so it can open offline. Fonts are served from this site.</p>
      <h2>Children</h2>
      <p>The app is for adults making books for children. It is not meant to be used by children on their own. Add a photograph only if you are the child&apos;s parent or legal guardian, or have their guardian&apos;s permission.</p>
      <h2>Your choices</h2>
      <p>Remove a photograph in Character Studio, delete a book in My Books, or delete everything in Settings. To exercise rights over data an AI provider holds, contact that provider. For questions about this site, write to <Contact />.</p>
    </div>
  );
}
