// Shared molecule state across tools, persisted to this browser (local-session mode).
import { useSyncExternalStore } from "react";

export interface SavedMol {
  id: string;
  name: string;
  smiles: string;
  project: string;
  savedAt: string;
}
export interface QuizResult {
  at: string;
  score: number;
  total: number;
  difficulty: string;
}
interface State {
  current: { name: string; smiles: string } | null;
  recent: { name: string; smiles: string; at: string }[];
  saved: SavedMol[];
  compare: { name: string; smiles: string }[];
  quiz: QuizResult[];
  analyses: number;
}

const KEY = "chemispace-v1";
const empty: State = { current: null, recent: [], saved: [], compare: [], quiz: [], analyses: 0 };
let state: State = empty;
let hydrated = false;
const listeners = new Set<() => void>();

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...empty, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
}
function set(fn: (s: State) => State) {
  hydrate();
  state = fn(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore quota */
  }
  listeners.forEach((l) => l());
}

export function useStore(): State {
  return useSyncExternalStore(
    (l) => {
      hydrate();
      listeners.add(l);
      // notify once after hydration so the client picks up persisted data
      queueMicrotask(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => empty,
  );
}

export const actions = {
  setCurrent(smiles: string, name = "") {
    set((s) => ({
      ...s,
      current: { smiles, name },
      analyses: s.analyses + 1,
      recent: [{ smiles, name, at: new Date().toISOString() }, ...s.recent.filter((r) => r.smiles !== smiles)].slice(0, 12),
    }));
  },
  save(name: string, smiles: string, project: string) {
    set((s) => ({
      ...s,
      saved: [{ id: crypto.randomUUID(), name, smiles, project: project || "Default", savedAt: new Date().toISOString() }, ...s.saved],
    }));
  },
  removeSaved(id: string) {
    set((s) => ({ ...s, saved: s.saved.filter((x) => x.id !== id) }));
  },
  importSaved(items: SavedMol[]) {
    set((s) => ({ ...s, saved: [...items, ...s.saved] }));
  },
  setCompare(list: { name: string; smiles: string }[]) {
    set((s) => ({ ...s, compare: list }));
  },
  addQuiz(r: QuizResult) {
    set((s) => ({ ...s, quiz: [r, ...s.quiz].slice(0, 50) }));
  },
  clearAll() {
    set(() => empty);
  },
};
