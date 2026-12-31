"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { TEMPLATES, coverFor } from "@/templates";

const COLLECTIONS = ["Adventure and discovery", "Magic and imagination"] as const;

export default function Explore() {
  const [query, setQuery] = useState("");
  const [age, setAge] = useState(0);
  const shown = TEMPLATES.filter((t) => {
    const [from, to] = t.ages.split("–").map(Number);
    return (!age || (age >= from && age <= to)) && `${t.title} ${t.premise} ${t.setting}`.toLowerCase().includes(query.toLowerCase());
  });

  return (
    <div className="wrap">
      <section className="grid items-end gap-6 py-10 md:grid-cols-[1.4fr_1fr]">
        <div>
          <h1>A book with your child in it, made at your kitchen table.</h1>
          <p className="mt-4 max-w-xl text-lg">Pick one of 25 original adventures, add your child&apos;s name, edit every line and take home a printable 8 × 8 inch PDF. The sample stories work without any AI account.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/create" className="btn btn-primary">Create a book</Link>
            <Link href="/create?template=own" className="btn">Create your own story</Link>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-1">
          <label className="field">Search stories
            <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="dragon, sea, moon…" />
          </label>
          <label className="field">Child&apos;s age
            <select className="input" value={age} onChange={(e) => setAge(Number(e.target.value))}>
              <option value={0}>Any age</option>
              {[3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
        </div>
      </section>

      <p role="status" className="sr-only">{shown.length} stories shown</p>
      {shown.length === 0 && <p className="card">No story matches that. Try another word, or write your own.</p>}
      {COLLECTIONS.map((collection) => {
        const list = shown.filter((t) => t.collection === collection);
        return list.length > 0 && (
          <section key={collection} className="mt-8">
            <h2>{collection}</h2>
            <ul className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {list.map((t) => (
                <li key={t.id} className="card flex flex-col !p-3">
                  <div className="relative overflow-hidden rounded-lg">
                    <Image src={coverFor(t.number)} alt={`Cover artwork for ${t.title}`} width={480} height={480} unoptimized className="aspect-square w-full" />
                  </div>
                  <h3 className="mt-3">{t.title}</h3>
                  <p className="text-sm text-plum">Ages {t.ages}</p>
                  <p className="mt-1 text-sm">{t.premise}</p>
                  <details className="mt-2 text-sm">
                    <summary className="cursor-pointer py-1 font-bold">About this story</summary>
                    <dl className="mt-1 grid gap-1">
                      {([["Hero", t.hero], ["Companions", t.cast.join("; ")], ["Setting", t.setting], ["Feeling", t.journey], ["Takeaway", t.lesson], ["Shape", t.structure], ["Art direction", t.art]] as const).map(([k, v]) => (
                        <div key={k}><dt className="inline font-bold">{k}: </dt><dd className="inline">{v}</dd></div>
                      ))}
                    </dl>
                    <span className="mt-2 flex gap-1" aria-hidden>{t.palette.map((c) => <span key={c} className="h-4 w-8 rounded" style={{ background: c }} />)}</span>
                  </details>
                  <Link href={`/create?template=${t.id}`} className="btn btn-small mt-auto" >Use this story<span className="sr-only">: {t.title}</span></Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
