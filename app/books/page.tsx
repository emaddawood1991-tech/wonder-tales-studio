"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { deleteProject, listProjects, parseImport, saveProject } from "@/features/storage/db";
import { uid } from "@/features/book/model";
import { PageCanvas } from "@/components/shared";
import type { Project } from "@/features/book/types";

export default function Books() {
  const [books, setBooks] = useState<Project[] | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(() => listProjects().then(setBooks).catch(() => { setBooks([]); setError("This browser is blocking local storage."); }), []);
  useEffect(() => { void load(); }, [load]);

  async function open(file: File) {
    setError("");
    try {
      if (file.size > 80 * 1024 * 1024) throw new Error("That file is too large.");
      // A new id, so importing never overwrites a book already here.
      await saveProject({ ...parseImport(await file.text()), id: uid() });
      await load();
    } catch {
      setError("This file is not a Wonder Tales project.");
    }
  }

  return (
    <div className="wrap py-8">
      <h1>My Books</h1>
      <p className="mt-2 max-w-2xl">Books are stored only in this browser on this device. Clearing browser data deletes them, so keep a project file of anything you care about.</p>
      <label className="field mt-4 max-w-md">Open a project file
        <input className="input" type="file" accept=".json,application/json" onChange={(e) => { const f = e.target.files?.[0]; if (f) void open(f); e.target.value = ""; }} />
      </label>
      {error && <p role="alert" className="error mt-3">{error}</p>}
      {!books ? <p className="mt-6">Loading…</p> : books.length === 0 ? (
        <p className="card mt-6">No books yet. <Link className="link" href="/create">Create one</Link>.</p>
      ) : (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {books.map((b) => (
            <li key={b.id} className="card grid content-start gap-2 !p-3">
              <PageCanvas project={b} index={0} size={400} label={`Cover of ${b.title}`} />
              <h2 className="!text-lg">{b.title}</h2>
              <p className="text-sm">{b.child.name || "No name yet"} · {b.interiorPages} pages · {new Date(b.updatedAt).toLocaleDateString()}</p>
              <div className="flex flex-wrap gap-2">
                <Link className="btn btn-small btn-primary" href={`/editor?id=${b.id}`}>Edit</Link>
                <Link className="btn btn-small" href={`/create?id=${b.id}&step=2`}>Details</Link>
                <Link className="btn btn-small" href={`/export?id=${b.id}`}>Export</Link>
                <button className="btn btn-small" onClick={async () => {
                  if (!window.confirm(`Delete "${b.title}" and its photographs from this device? This cannot be undone.`)) return;
                  await deleteProject(b.id);
                  await load();
                }}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
