"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { listProjects } from "@/features/storage/db";
import { renderPage } from "@/features/pdf-export/render";
import type { Project } from "@/features/book/types";

export function PageCanvas({ project, index, size = 600, label }: { project: Project; index: number; size?: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    // Render off-screen, then copy, so overlapping renders never mix on the visible canvas.
    const off = document.createElement("canvas");
    renderPage(off, project, index, size).then(() => {
      const target = ref.current;
      if (!live || !target) return;
      target.width = off.width;
      target.height = off.height;
      target.getContext("2d")!.drawImage(off, 0, 0);
      setError("");
    }).catch((e: Error) => live && setError(e.message));
    return () => { live = false; };
  }, [project, index, size]);
  return (
    <>
      <canvas ref={ref} width={size} height={size} role="img" aria-label={label} className="block aspect-square w-full" />
      {error && <p className="error">{error}</p>}
    </>
  );
}

export function PickProject({ target, title }: { target: string; title: string }) {
  const [books, setBooks] = useState<Project[] | null>(null);
  useEffect(() => { listProjects().then(setBooks).catch(() => setBooks([])); }, []);
  return (
    <div className="wrap py-10">
      <h1>{title}</h1>
      {!books ? <p className="mt-4">Loading your books…</p> : books.length === 0 ? (
        <p className="mt-4">You have no books yet. <Link className="link" href="/create">Create your first book</Link>.</p>
      ) : (
        <ul className="mt-6 grid gap-3">
          {books.map((b) => (
            <li key={b.id}><Link className="btn" href={`${target}?id=${b.id}`}>{b.title}{b.child.name && ` · ${b.child.name}`}</Link></li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Inner({ children }: { children: (params: URLSearchParams) => React.ReactNode }) {
  const params = useSearchParams();
  return <>{children(new URLSearchParams(params.toString()))}</>;
}

/** useSearchParams needs a Suspense boundary to keep the page shell static. */
export function WithParams({ children }: { children: (params: URLSearchParams) => React.ReactNode }) {
  return <Suspense fallback={<p className="wrap py-10">Loading…</p>}><Inner>{children}</Inner></Suspense>;
}
