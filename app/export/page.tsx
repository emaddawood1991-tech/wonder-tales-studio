"use client";

import { PickProject, WithParams } from "@/components/shared";
import { useProject } from "@/components/useProject";
import { ExportPanel } from "@/features/pdf-export/ExportPanel";

function Open({ id }: { id: string }) {
  const { project, status } = useProject(id);
  if (status === "loading") return <p className="wrap py-10">Loading your book…</p>;
  if (!project) return <PickProject target="/export" title="Export" />;
  return <ExportPanel project={project} />;
}

export default function ExportPage() {
  return (
    <WithParams>
      {(p) => p.get("id") ? <Open key={p.get("id")} id={p.get("id")!} /> : <PickProject target="/export" title="Export" />}
    </WithParams>
  );
}
