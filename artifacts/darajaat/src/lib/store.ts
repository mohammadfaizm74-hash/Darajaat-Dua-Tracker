import { useSyncExternalStore } from "react";

export type Importance = "normal" | "high" | "urgent";
export type Status = "active" | "answered";
export type TileSize = "S" | "M" | "L" | "featured";

export interface Dua {
  id: string;
  text: string;
  category: string;
  allahNameId?: number;
  importance: Importance;
  deadline?: string;
  createdAt: string;
  lastMadeAt?: string | null;
  status: Status;
  answeredNote?: string;
}

export const PRESET_CATEGORIES = ["Myself", "Family", "Ummah", "Rizq", "Health", "Forgiveness", "Akhirah"];

export interface CategoryPaletteEntry {
  bg: string;
  text: "#FFFFFF" | "#161616";
}

const PRESET_PALETTE: Record<string, CategoryPaletteEntry> = {
  Myself: { bg: "var(--cat-myself)", text: "#FFFFFF" },
  Family: { bg: "var(--cat-family)", text: "#161616" },
  Ummah: { bg: "var(--cat-ummah)", text: "#FFFFFF" },
  Rizq: { bg: "var(--cat-rizq)", text: "#FFFFFF" },
  Health: { bg: "var(--cat-health)", text: "#FFFFFF" },
  Forgiveness: { bg: "var(--cat-forgiveness)", text: "#FFFFFF" },
  Akhirah: { bg: "var(--cat-akhirah)", text: "#161616" },
};

const PALETTE_LIST: CategoryPaletteEntry[] = Object.values(PRESET_PALETTE);

export function categoryPalette(cat: string): CategoryPaletteEntry {
  if (PRESET_PALETTE[cat]) return PRESET_PALETTE[cat];
  let h = 0;
  for (const c of cat) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PALETTE_LIST[h % PALETTE_LIST.length];
}

export function categoryColor(cat: string): string {
  return categoryPalette(cat).bg;
}

const K_DUAS = "darajaat.duas";
const K_CATS = "darajaat.categories";
const K_SEEDED = "darajaat.seeded";

const DAY = 86400000;
const iso = (offsetDays: number) => new Date(Date.now() + offsetDays * DAY).toISOString();
const isoDate = (offsetDays: number) => iso(offsetDays).slice(0, 10);

function seed(): Dua[] {
  const s = (o: Omit<Dua, "id" | "createdAt"> & { created: number }): Dua => {
    const { created, ...rest } = o;
    return { ...rest, id: crypto.randomUUID(), createdAt: iso(-created) };
  };
  return [
    s({ text: "Ya Allah, accept my fasting, my qiyam and my sadaqah this Ramadan, and let me reach Laylatul Qadr with a soft heart.", category: "Akhirah", allahNameId: 85, importance: "urgent", deadline: isoDate(3), lastMadeAt: iso(-4), status: "active", created: 12 }),
    s({ text: "Heal my mother completely, a healing that leaves no illness behind.", category: "Health", allahNameId: 63, importance: "high", deadline: isoDate(9), lastMadeAt: iso(-2), status: "active", created: 10 }),
    s({ text: "Open a door of halal rizq for me after this contract ends, and put barakah in whatever You give.", category: "Rizq", allahNameId: 17, importance: "high", lastMadeAt: iso(-1), status: "active", created: 8 }),
    s({ text: "Forgive me for what I hid from people and could never hide from You.", category: "Forgiveness", allahNameId: 82, importance: "normal", lastMadeAt: iso(-6), status: "active", created: 14 }),
    s({ text: "Bring warmth back between my brother and me before Eid.", category: "Family", allahNameId: 47, importance: "normal", lastMadeAt: iso(0), status: "active", created: 5 }),
    s({ text: "Protect the people of Gaza, feed the hungry and shelter the displaced.", category: "Ummah", allahNameId: 5, importance: "normal", lastMadeAt: null, status: "active", created: 1 }),
    s({ text: "Let me finish the whole Qur'an this month with understanding, not just recitation.", category: "Myself", allahNameId: 94, importance: "normal", lastMadeAt: iso(-3), status: "answered", answeredNote: "Completed on the 27th night, after Fajr. The tafsir circle at the masjid carried me through.", created: 20 }),
    s({ text: "Ease my sister's exams.", category: "Family", allahNameId: 30, importance: "high", lastMadeAt: iso(-7), status: "answered", answeredNote: "", created: 18 }),
  ];
}

interface State {
  duas: Dua[];
  customCategories: string[];
}

function load(): State {
  if (typeof window === "undefined") return { duas: [], customCategories: [] };
  try {
    if (!localStorage.getItem(K_SEEDED)) {
      const duas = seed();
      localStorage.setItem(K_DUAS, JSON.stringify(duas));
      localStorage.setItem(K_SEEDED, "1");
    }
    return {
      duas: JSON.parse(localStorage.getItem(K_DUAS) || "[]"),
      customCategories: JSON.parse(localStorage.getItem(K_CATS) || "[]"),
    };
  } catch {
    return { duas: [], customCategories: [] };
  }
}

let state: State = load();
const listeners = new Set<() => void>();

function set(next: State) {
  state = next;
  localStorage.setItem(K_DUAS, JSON.stringify(state.duas));
  localStorage.setItem(K_CATS, JSON.stringify(state.customCategories));
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStore() {
  return useSyncExternalStore(subscribe, () => state);
}

export const actions = {
  add(d: Omit<Dua, "id" | "createdAt" | "status" | "lastMadeAt">) {
    const dua: Dua = { ...d, id: crypto.randomUUID(), createdAt: new Date().toISOString(), lastMadeAt: null, status: "active" };
    set({ ...state, duas: [dua, ...state.duas] });
    return dua;
  },
  update(id: string, patch: Partial<Dua>) {
    set({ ...state, duas: state.duas.map((d) => (d.id === id ? { ...d, ...patch } : d)) });
  },
  remove(id: string) {
    set({ ...state, duas: state.duas.filter((d) => d.id !== id) });
  },
  markMade(id: string) {
    actions.update(id, { lastMadeAt: new Date().toISOString() });
  },
  answer(id: string, note?: string) {
    actions.update(id, { status: "answered", answeredNote: note ?? "" });
  },
  reactivate(id: string) {
    actions.update(id, { status: "active" });
  },
  addCategory(name: string) {
    const n = name.trim();
    if (!n) return;
    const all = [...PRESET_CATEGORIES, ...state.customCategories].map((c) => c.toLowerCase());
    if (all.includes(n.toLowerCase())) return;
    set({ ...state, customCategories: [...state.customCategories, n] });
  },
};

const IMPORTANCE_WEIGHT: Record<Importance, number> = { normal: 10, high: 25, urgent: 42 };

export function daysUntil(date: string, now = Date.now()) {
  const end = new Date(date + "T23:59:59").getTime();
  return Math.ceil((end - now) / DAY);
}

export function priorityScore(d: Dua, now = Date.now()): number {
  let score = IMPORTANCE_WEIGHT[d.importance];
  if (d.deadline) {
    const left = daysUntil(d.deadline, now);
    score += left <= 0 ? 35 : Math.max(0, 30 - left * 2.5);
  }
  const since = (now - new Date(d.lastMadeAt || d.createdAt).getTime()) / DAY;
  score += Math.min(24, Math.max(0, since) * 3);
  return Math.round(score * 10) / 10;
}

export function tileSize(score: number): TileSize {
  if (score >= 68) return "featured";
  if (score >= 44) return "L";
  if (score >= 26) return "M";
  return "S";
}

export function byPriority(duas: Dua[]) {
  const now = Date.now();
  return duas
    .filter((d) => d.status === "active")
    .map((d) => ({ dua: d, score: priorityScore(d, now) }))
    .sort((a, b) => b.score - a.score);
}

export function relativeMade(d: Dua) {
  if (!d.lastMadeAt) return "Not yet made";
  const days = Math.floor((Date.now() - new Date(d.lastMadeAt).getTime()) / DAY);
  if (days <= 0) return "Made today";
  if (days === 1) return "Made yesterday";
  return `Made ${days} days ago`;
}
