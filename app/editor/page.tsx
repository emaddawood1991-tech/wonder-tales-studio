"use client";

import { PickProject, WithParams } from "@/components/shared";
import { useProject } from "@/components/useProject";
import { Editor } from "@/features/book-editor/Editor";

function Open({ id, start }: { id: string; start: number }) {
  const state = useProject(id);
  if (state.status === "loading") return <p className="wrap py-10">Loading your book…</p>;
  if (!state.project) return <PickProject target="/editor" title="Book Editor" />;
  return <Editor {...state} project={state.project} start={start} />;
}

export default function EditorPage() {
  return (
    <WithParams>
      {(p) => p.get("id")
        ? <Open key={p.get("id")} id={p.get("id")!} start={Math.max(0, Number(p.get("page")) || 0)} />
        : <PickProject target="/editor" title="Book Editor" />}
    </WithParams>
  );
}
