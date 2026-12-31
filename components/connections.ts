"use client";

import { useSyncExternalStore } from "react";
import { PROVIDERS, type ProviderId } from "@/providers/shared";

/**
 * API keys and model choices are held in memory only. Nothing here is written to
 * storage, so closing or reloading the tab forgets every key.
 */
export interface Connections {
  keys: Partial<Record<ProviderId, string>>;
  models: Partial<Record<ProviderId, { text: string[]; image: string[] }>>;
  text: { provider: ProviderId; model: string } | null;
  image: { provider: ProviderId; model: string } | null;
}

const empty: Connections = { keys: {}, models: {}, text: null, image: null };
let state = empty;
const listeners = new Set<() => void>();

export function setConnections(change: (c: Connections) => Connections) {
  state = change(state);
  listeners.forEach((l) => l());
}

export const useConnections = () =>
  useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => state, () => empty);

async function post<T>(url: string, key: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json", "x-provider-key": key }, body: JSON.stringify(body) });
  const data = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok || !data) throw new Error(data?.error ?? `The request failed (${res.status}). Please retry.`);
  return data;
}

export async function connect(provider: ProviderId, key: string) {
  const models = await post<{ text: string[]; image: string[] }>("/api/models", key, { provider });
  setConnections((c) => ({
    ...c,
    keys: { ...c.keys, [provider]: key },
    models: { ...c.models, [provider]: models },
    text: c.text ?? (models.text[0] ? { provider, model: models.text[0] } : null),
    image: c.image ?? (PROVIDERS[provider].capabilities.includes("image") && models.image[0] ? { provider, model: models.image[0] } : null),
  }));
  return models;
}

export function disconnect(provider: ProviderId) {
  setConnections((c) => {
    const keys = { ...c.keys };
    const models = { ...c.models };
    delete keys[provider];
    delete models[provider];
    return { keys, models, text: c.text?.provider === provider ? null : c.text, image: c.image?.provider === provider ? null : c.image };
  });
}

export async function requestText(system: string, prompt: string): Promise<string> {
  const choice = state.text;
  if (!choice) throw new Error("Connect a text provider in AI Connections first.");
  return (await post<{ text: string }>("/api/generate/text", state.keys[choice.provider]!, { ...choice, system, prompt })).text;
}

export async function requestImage(prompt: string, references: string[]): Promise<string> {
  const choice = state.image;
  if (!choice) throw new Error("Connect an image provider in AI Connections first.");
  return (await post<{ image: string }>("/api/generate/image", state.keys[choice.provider]!, { ...choice, prompt, references })).image;
}
