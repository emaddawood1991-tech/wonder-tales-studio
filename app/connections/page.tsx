"use client";

import Link from "next/link";
import { useState } from "react";
import { AiOff } from "@/components/AiOff";
import { AI_ENABLED } from "@/features/flags";
import { connect, disconnect, setConnections, useConnections } from "@/components/connections";
import { PROVIDERS, type Capability, type ProviderId } from "@/providers/shared";

function Provider({ id }: { id: ProviderId }) {
  const info = PROVIDERS[id];
  const connections = useConnections();
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const connected = Boolean(connections.keys[id]);

  async function test(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const m = await connect(id, key.trim());
      setKey("");
      setMessage({ ok: true, text: `Connected. ${m.text.length} text and ${m.image.length} image models available to this key.` });
    } catch (error) {
      setMessage({ ok: false, text: (error as Error).message });
    }
    setBusy(false);
  }

  return (
    <form className="card grid content-start gap-3" onSubmit={test}>
      <h2>{info.label}</h2>
      <p className="text-sm">{info.capabilities.includes("image") ? "Stories and illustrations." : "Stories only. This provider has no image generation."}</p>
      <label className="field">{info.label} API key
        <input className="input" type="password" autoComplete="off" spellCheck={false} value={key} onChange={(e) => setKey(e.target.value)} />
      </label>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary" disabled={busy || key.trim().length < 10}>{busy ? "Testing…" : "Test connection"}</button>
        {connected && <button type="button" className="btn" onClick={() => { disconnect(id); setMessage(null); }}>Forget key</button>}
      </div>
      <p role="status" className={message ? (message.ok ? "note" : "error") : "sr-only"}>{message?.text}</p>
      <p className="text-sm">
        <a className="link" href={info.keyUrl} target="_blank" rel="noreferrer">Get a key</a> · <a className="link" href={info.pricingUrl} target="_blank" rel="noreferrer">Current prices</a> · <a className="link" href={info.terms} target="_blank" rel="noreferrer">Their terms</a> · <Link className="link" href="/privacy">Privacy</Link>
      </p>
    </form>
  );
}

export default function ConnectionsPage() {
  if (!AI_ENABLED) return <div className="wrap py-10"><h1 className="mb-4">AI Connections</h1><AiOff what="Connecting an AI account" /></div>;
  return <ConnectionsForm />;
}

function ConnectionsForm() {
  const connections = useConnections();
  const chooser = (capability: Capability) => {
    const options = (Object.keys(connections.models) as ProviderId[]).flatMap((p) => connections.models[p]![capability].map((m) => ({ p, m })));
    const current = connections[capability];
    return (
      <label className="field">{capability === "text" ? "Story model" : "Illustration model"}
        <select className="input" disabled={!options.length} value={current ? `${current.provider}|${current.model}` : ""}
          onChange={(e) => {
            const [provider, model] = e.target.value.split("|");
            setConnections((c) => ({ ...c, [capability]: provider ? { provider: provider as ProviderId, model } : null }));
          }}>
          <option value="">{options.length ? "Choose a model" : "Connect a provider first"}</option>
          {options.map(({ p, m }) => <option key={p + m} value={`${p}|${m}`}>{PROVIDERS[p].label}: {m}</option>)}
        </select>
      </label>
    );
  };

  return (
    <div className="wrap py-10">
      <h1>AI Connections</h1>
      <div className="note mt-4 max-w-3xl">
        <p>You use your own account and pay the provider directly. Keys stay in this tab&apos;s memory: they are not saved, and reloading the page forgets them.</p>
        <p className="mt-2">Each request passes through this app&apos;s server to reach the provider. The server does not store or log your key, your text or your photographs. <Link className="link" href="/privacy">Privacy policy</Link></p>
        <p className="mt-2">This app does not quote prices because providers change them often. A story takes 4 text requests; each illustration or character sheet is 1 image request.</p>
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">{(Object.keys(PROVIDERS) as ProviderId[]).map((id) => <Provider key={id} id={id} />)}</div>
      <section className="card mt-6 grid gap-4 md:grid-cols-2">{chooser("text")}{chooser("image")}</section>
    </div>
  );
}
