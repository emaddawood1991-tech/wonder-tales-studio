"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import DoodleCrewFooter, { type CrewMember } from "./ui/doodle-crew-footer";
import { useStill } from "./motion";
import { Contact } from "./contact";
import { AI_ENABLED } from "@/features/flags";

const CREW: CrewMember[] = [
  { kind: "yeti", letter: 0, seat: "front", offset: -0.3, name: "Bruno the yeti", says: "Is there a snack in this story?" },
  { kind: "bird", letter: 1, seat: "top", name: "Pip the bird", says: "Read it again!" },
  { kind: "mushroom", letter: 2, seat: "front", offset: 0.1, name: "Morel the mushroom", says: "I want to be on page three." },
  { kind: "kid", letter: 3, seat: "top", name: "Juno", says: "Up here! I can see the ending." },
  { kind: "ghost", letter: 4, seat: "behind", name: "Boo the ghost", says: "Boo. Sorry. Hello." },
  { kind: "cat", letter: 5, seat: "front", offset: 0.4, flip: true, name: "Patch the cat", says: "I only came for the lap." },
];

const WORKING = ["/editor", "/export"];

export function SiteFooter() {
  const path = usePathname();
  const still = useStill();
  // Editing screens keep a plain footer so nothing competes with the page being worked on.
  if (WORKING.includes(path)) {
    return (
      <footer className="border-t border-rule bg-cream py-4 text-sm">
        <div className="wrap flex flex-wrap justify-between gap-3">
          <p>Wonder Tales · Dawoud Labs</p>
          <p className="flex gap-4"><Link className="link" href="/privacy">Privacy</Link><Link className="link" href="/terms">Terms</Link></p>
        </div>
      </footer>
    );
  }
  return (
    <>
      <DoodleCrewFooter
        wordmark="WONDER"
        brand="Wonder Tales"
        blurb="Storybooks with your child's name in them, made at your own table."
        tagline="Every good story needs someone small in it."
        height="auto"
        still={still}
        preset="paper"
        palette={{ background: "#2b1463", ink: "#fff7dd", accent: "#ffc933" }}
        fontFamily='"Fraunces", "Arial Black", sans-serif'
        serifFamily='"Lora", Georgia, serif'
        crew={CREW}
        doodles={["star", "heart", "sparkle", "spiral", "plane", "star"]}
        columns={[
          { title: "Make", links: [{ label: "Explore stories", href: "/" }, { label: "Create a book", href: "/create" }, { label: "My books", href: "/books" }] },
          { title: "Tools", links: [{ label: "Book editor", href: "/editor" }, { label: "Character studio", href: "/characters" }, ...(AI_ENABLED ? [{ label: "AI connections", href: "/connections" }] : [])] },
          { title: "About", links: [{ label: "Privacy", href: "/privacy" }, { label: "Terms", href: "/terms" }, { label: "Source code", href: "https://github.com/emaddawood1991-tech/wonder-tales-studio" }] },
        ]}
        actions={[{ label: "Create a book", href: "/create", icon: "star", variant: "solid" }]}
        copyright="© 2026 Dawoud Labs · MIT licence"
        legal={[{ label: "Footer drawing by @kedhareswer (21st.dev)", href: "https://21st.dev/@kedhareswer/components/doodle-crew-footer" }]}
        socials={[]}
      />
      <aside aria-label="Contact" className="bg-cream pt-3 pb-16 text-center text-sm">Contact: <Contact /></aside>
    </>
  );
}
