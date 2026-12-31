import { projectSchema, type Project } from "../book/types.ts";

// Projects, including photographs, live only in this browser's IndexedDB.
const NAME = "wonder-tales";
const STORE = "projects";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, action: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = action(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  }).finally(() => db.close());
}

export const saveProject = (p: Project) => run("readwrite", (s) => s.put({ ...p, updatedAt: Date.now() }));
export const getProject = (id: string) => run<Project | undefined>("readonly", (s) => s.get(id));
export const listProjects = async () => (await run<Project[]>("readonly", (s) => s.getAll())).sort((a, b) => b.updatedAt - a.updatedAt);
export const deleteProject = (id: string) => run("readwrite", (s) => s.delete(id));
export const deleteAll = () => run("readwrite", (s) => s.clear());

export function parseImport(json: string): Project {
  const parsed = projectSchema.safeParse(JSON.parse(json));
  if (!parsed.success) throw new Error("This file is not a Wonder Tales project.");
  return parsed.data;
}
