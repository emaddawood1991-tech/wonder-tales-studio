"use client";

import Link from "next/link";
import { useState } from "react";
import { deleteAll, listProjects, saveProject } from "@/features/storage/db";
import { setConnections } from "@/components/connections";

export default function Settings() {
  const [message, setMessage] = useState("");

  async function removePhotos() {
    if (!window.confirm("Remove every reference photograph and character sheet from all books? Pictures placed on pages stay.")) return;
    for (const p of await listProjects()) await saveProject({ ...p, photos: [], sheet: { src: null, approved: false } });
    setMessage("Reference photographs and character sheets removed.");
  }

  async function wipe() {
    if (!window.confirm("Permanently delete every book and photograph stored by this app on this device? This cannot be undone.")) return;
    await deleteAll();
    setConnections(() => ({ keys: {}, models: {}, text: null, image: null }));
    setMessage("All books, photographs and keys have been removed from this browser.");
  }

  return (
    <div className="wrap py-8">
      <h1>Settings</h1>
      <section className="card mt-5 grid max-w-2xl gap-3">
        <h2>Your data</h2>
        <p>Everything stays in this browser. There is no account and nothing to delete on our side. See the <Link className="link" href="/privacy">privacy policy</Link> for what AI providers receive.</p>
        <button className="btn justify-self-start" onClick={removePhotos}>Remove all photographs</button>
        <button className="btn justify-self-start border-[#9b1c31] text-[#7a1024]" onClick={wipe}>Delete all my data</button>
        <p role="status" className={message ? "note" : "sr-only"}>{message}</p>
      </section>
      <section className="card mt-4 max-w-2xl">
        <h2>Install</h2>
        <p className="mt-2">On supported browsers you can install Wonder Tales from the address bar or the browser menu (“Install app” or “Add to Home Screen”).</p>
      </section>
    </div>
  );
}
