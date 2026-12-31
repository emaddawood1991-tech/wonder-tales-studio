"use client";

import Link from "next/link";
import { PickProject, WithParams } from "@/components/shared";
import { useProject } from "@/components/useProject";
import { CharacterStudio } from "@/features/character-studio/CharacterStudio";

function Open({ id }: { id: string }) {
  const { project, status, update, saved } = useProject(id);
  if (status === "loading") return <p className="wrap py-10">Loading your book…</p>;
  if (!project) return <PickProject target="/characters" title="Character Studio" />;
  return (
    <div className="wrap py-8">
      <h1>Character Studio</h1>
      <p className="mt-2">{project.title} · <Link className="link" href={`/editor?id=${project.id}`}>Open in the editor</Link> <span role="status" className="ms-3 text-sm">{saved}</span></p>
      <div className="mt-5"><CharacterStudio project={project} update={update} /></div>
    </div>
  );
}

export default function Characters() {
  return (
    <WithParams>
      {(p) => p.get("id") ? <Open key={p.get("id")} id={p.get("id")!} /> : <PickProject target="/characters" title="Character Studio" />}
    </WithParams>
  );
}
