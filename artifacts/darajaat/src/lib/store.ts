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
  answeredAt?: string;
}

export const PRESET_CATEGORIES = ["Myself", "Family", "Ummah", "Rizq", "Health", "Forgiveness", "Akhirah"];
export const DEFAULT_RAMADAN_START = "2027-02-08";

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
const K_DAY_OFFSET = "darajaat.dayOffset";
const K_RAMADAN_START = "darajaat.ramadanStart";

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
    s({ text: "Heal my mother completely, a healing that leaves no illness behind.", category: "Health", allahNameId: 101, importance: "high", deadline: isoDate(6), lastMadeAt: iso(-2), status: "active", created: 10 }),
    s({ text: "Open a door of halal rizq for me after this contract ends, and put barakah in whatever You give.", category: "Rizq", allahNameId: 17, importance: "high", lastMadeAt: iso(-1), status: "active", created: 8 }),
    s({ text: "Forgive me for what I hid from people and could never hide from You.", category: "Forgiveness", allahNameId: 82, importance: "normal", lastMadeAt: iso(-6), status: "active", created: 14 }),
    s({ text: "Bring warmth back between my brother and me before Eid.", category: "Family", allahNameId: 47, importance: "normal", lastMadeAt: iso(0), status: "active", created: 5 }),
    s({ text: "Protect the people of Gaza, feed the hungry and shelter the displaced.", category: "Ummah", allahNameId: 100, importance: "normal", lastMadeAt: null, status: "active", created: 1 }),
    s({ text: "Let me finish the whole Qur'an this month with understanding, not just recitation.", category: "Myself", allahNameId: 94, importance: "normal", lastMadeAt: iso(-3), status: "answered", answeredNote: "Completed on the 27th night, after Fajr. The tafsir circle at the masjid carried me through.", answeredAt: iso(-2), created: 20 }),
    s({ text: "Ease my sister's exams.", category: "Family", allahNameId: 30, importance: "high", lastMadeAt: iso(-7), status: "answered", answeredNote: "", answeredAt: iso(-5), created: 18 }),
  ];
}

interface State {
  duas: Dua[];
  customCategories: string[];
  dayOffset: number;
  ramadanStart: string;
  loading: boolean;
  error: string | null;
}

function load(): State {
  if (typeof window === "undefined") {
    return {
      duas: [],
      customCategories: [],
      dayOffset: 0,
      ramadanStart: DEFAULT_RAMADAN_START,
      loading: true,
      error: null,
    };
  }
  try {
    if (!localStorage.getItem(K_SEEDED)) {
      const duas = seed();
      localStorage.setItem(K_DUAS, JSON.stringify(duas));
      localStorage.setItem(K_SEEDED, "1");
    }
    const rawOffset = Number(localStorage.getItem(K_DAY_OFFSET) || "0");
    const savedRamadan = localStorage.getItem(K_RAMADAN_START);
    const parsedDuas = JSON.parse(localStorage.getItem(K_DUAS) || "[]");
    const parsedCats = JSON.parse(localStorage.getItem(K_CATS) || "[]");
    if (!Array.isArray(parsedDuas) || !Array.isArray(parsedCats)) {
      throw new Error("Stored data is corrupted.");
    }
    return {
      duas: parsedDuas,
      customCategories: parsedCats,
      dayOffset: Number.isFinite(rawOffset) ? rawOffset : 0,
      ramadanStart: savedRamadan && /^\d{4}-\d{2}-\d{2}$/.test(savedRamadan) ? savedRamadan : DEFAULT_RAMADAN_START,
      loading: false,
      error: null,
    };
  } catch {
    return {
      duas: [],
      customCategories: [],
      dayOffset: 0,
      ramadanStart: DEFAULT_RAMADAN_START,
      loading: false,
      error: "Could not read your saved duas from browser storage. Check that local storage is enabled.",
    };
  }
}

let state: State = load();
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

function set(next: State) {
  try {
    localStorage.setItem(K_DUAS, JSON.stringify(next.duas));
    localStorage.setItem(K_CATS, JSON.stringify(next.customCategories));
    localStorage.setItem(K_DAY_OFFSET, String(next.dayOffset));
    localStorage.setItem(K_RAMADAN_START, next.ramadanStart);
    state = { ...next, error: null };
  } catch {
    state = {
      ...next,
      error: "Changes could not be saved to browser storage. Your storage may be full or restricted.",
    };
  }
  notify();
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStore() {
  return useSyncExternalStore(subscribe, () => state);
}

export function getAppNow(dayOffset = state.dayOffset): number {
  return Date.now() + dayOffset * DAY;
}

export function exportDuasJson() {
  const payload = {
    exportedAt: new Date().toISOString(),
    ramadanStart: state.ramadanStart,
    customCategories: state.customCategories,
    duas: state.duas,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `darajaat-duas-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const actions = {
  add(d: Omit<Dua, "id" | "createdAt" | "status" | "lastMadeAt">) {
    const dua: Dua = {
      ...d,
      id: crypto.randomUUID(),
      createdAt: new Date(getAppNow()).toISOString(),
      lastMadeAt: null,
      status: "active",
    };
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
    actions.update(id, { lastMadeAt: new Date(getAppNow()).toISOString() });
  },
  answer(id: string, note?: string) {
    actions.update(id, {
      status: "answered",
      answeredNote: note ?? "",
      answeredAt: new Date(getAppNow()).toISOString(),
    });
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
  skipDay() {
    set({ ...state, dayOffset: state.dayOffset + 1 });
  },
  resetDay() {
    set({ ...state, dayOffset: 0 });
  },
  setRamadanStart(date: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    set({ ...state, ramadanStart: date });
  },
  resetRamadanStart() {
    set({ ...state, ramadanStart: DEFAULT_RAMADAN_START });
  },
  clearError() {
    state = { ...state, error: null };
    notify();
  },
  reload() {
    state = load();
    notify();
  },
};

const IMPORTANCE_WEIGHT: Record<Importance, number> = { normal: 10, high: 20, urgent: 30 };

export function daysUntil(date: string, now = getAppNow()): number {
  const end = new Date(date + "T23:59:59").getTime();
  return Math.floor((end - now) / DAY);
}

export function daysUntilStartOfDay(date: string, now = getAppNow()): number {
  const d = new Date(now);
  const todayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const [y, m, day] = date.split("-").map(Number);
  const targetStart = new Date(y, m - 1, day).getTime();
  return Math.round((targetStart - todayStart) / DAY);
}

export function daysSinceLastMade(d: Dua, now = getAppNow()): number {
  const ref = new Date(d.lastMadeAt || d.createdAt).getTime();
  return Math.max(0, Math.floor((now - ref) / DAY));
}

export function priorityScore(d: Dua, now = getAppNow()): number {
  let score = IMPORTANCE_WEIGHT[d.importance];
  if (d.deadline) {
    const left = daysUntil(d.deadline, now);
    if (left <= 0) score += 30;
    else if (left <= 3) score += 20;
    else if (left <= 7) score += 10;
  }
  score += Math.min(daysSinceLastMade(d, now), 7) * 2;
  return score;
}

export function tileSize(score: number): TileSize {
  if (score >= 45) return "featured";
  if (score >= 30) return "L";
  if (score >= 15) return "M";
  return "S";
}

export function byPriority(duas: Dua[], now = getAppNow()) {
  return duas
    .filter((d) => d.status === "active")
    .map((d) => ({ dua: d, score: priorityScore(d, now) }))
    .sort((a, b) => b.score - a.score);
}

export function relativeMade(d: Dua, now = getAppNow()): string | null {
  const days = daysSinceLastMade(d, now);
  if (days <= 0) return null;
  if (days === 1) return "Not made for 1 day";
  return `Not made for ${days} days`;
}
