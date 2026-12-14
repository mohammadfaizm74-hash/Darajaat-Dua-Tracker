import { useSyncExternalStore } from "react";

export type Importance = "small" | "big";
export type Status = "active" | "answered";
export type TileSize = "S" | "M" | "L" | "featured";

export interface Dua {
  id: string;
  text: string;
  category: string;
  allahNameId?: number;
  importance: Importance;
  createdAt: string;
  lastMadeAt?: string | null;
  status: Status;
  answeredNote?: string;
  answeredAt?: string;
}

export interface MadeLogEntry {
  duaId: string;
  category: string;
  nameId?: number;
  timestamp: string;
}

export interface SessionLogEntry {
  startedAt: string;
  endedAt: string;
  duaCount: number;
}

export type ReflectionKind = "reflection" | "step";

export interface Reflection {
  id: string;
  kind: ReflectionKind;
  question: string | null;
  text: string;
  duaId: string | null;
  createdAt: string;
  doneAt: string | null;
}

export interface ReflectionLogEntry {
  reflectionId: string;
  kind: ReflectionKind;
  timestamp: string;
}

export interface StepCompletedLogEntry {
  reflectionId: string;
  timestamp: string;
}

export interface ActivityLog {
  reflectionsWritten: number;
  stepsCompleted: number;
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
const K_MADE_LOG = "darajaat.madeLog";
const K_SESSION_LOG = "darajaat.sessionLog";
const K_REFLECTIONS = "darajaat.reflections";
const K_REFLECTION_LOG = "darajaat.reflectionLog";
const K_STEP_COMPLETED_LOG = "darajaat.stepCompletedLog";
const K_ACTIVITY_LOG = "darajaat.activityLog";
const K_ONBOARDED = "darajaat_onboarded";
const K_VISIT_COUNT = "darajaat.visitCount";
const K_USER_ADDED_DUA = "darajaat.userAddedDua";

let sessionOnboarded = false;
let countedVisit = false;

function hasCompletedOnboarding(): boolean {
  if (sessionOnboarded) return true;
  if (typeof window === "undefined") return true;
  try {
    return Boolean(localStorage.getItem(K_ONBOARDED));
  } catch {
    return false;
  }
}

function markOnboardingComplete() {
  sessionOnboarded = true;
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(K_ONBOARDED, "1");
  } catch {
    // localStorage unavailable: sessionOnboarded keeps it hidden for this session
  }
}

const DAY = 86400000;
const iso = (offsetDays: number) => new Date(Date.now() + offsetDays * DAY).toISOString();

function seed(): Dua[] {
  const s = (o: Omit<Dua, "id" | "createdAt"> & { created: number }): Dua => {
    const { created, ...rest } = o;
    return { ...rest, id: crypto.randomUUID(), createdAt: iso(-created) };
  };
  return [
    s({ text: "Ya Allah, accept my fasting, my qiyam and my sadaqah this Ramadan, and let me reach Laylatul Qadr with a soft heart.", category: "Akhirah", allahNameId: 85, importance: "big", lastMadeAt: iso(-4), status: "active", created: 12 }),
    s({ text: "Heal my mother completely, a healing that leaves no illness behind.", category: "Health", allahNameId: 101, importance: "big", lastMadeAt: iso(-2), status: "active", created: 10 }),
    s({ text: "Open a door of halal rizq for me after this contract ends, and put barakah in whatever You give.", category: "Rizq", allahNameId: 17, importance: "big", lastMadeAt: iso(-1), status: "active", created: 8 }),
    s({ text: "Forgive me for what I hid from people and could never hide from You.", category: "Forgiveness", allahNameId: 82, importance: "small", lastMadeAt: iso(-6), status: "active", created: 14 }),
    s({ text: "Bring warmth back between my brother and me before Eid.", category: "Family", allahNameId: 47, importance: "small", lastMadeAt: iso(0), status: "active", created: 5 }),
    s({ text: "Protect the people of Gaza, feed the hungry and shelter the displaced.", category: "Ummah", allahNameId: 100, importance: "small", lastMadeAt: null, status: "active", created: 1 }),
    s({ text: "Let me finish the whole Qur'an this month with understanding, not just recitation.", category: "Myself", allahNameId: 94, importance: "small", lastMadeAt: iso(-3), status: "answered", answeredNote: "Completed on the 27th night, after Fajr. The tafsir circle at the masjid carried me through.", answeredAt: iso(-2), created: 20 }),
    s({ text: "Ease my sister's exams.", category: "Family", allahNameId: 30, importance: "big", lastMadeAt: iso(-7), status: "answered", answeredNote: "", answeredAt: iso(-5), created: 18 }),
  ];
}

function migrateImportance(raw: unknown): Importance {
  if (raw === "big" || raw === "high" || raw === "urgent") return "big";
  return "small";
}

function migrateDua(raw: unknown): Dua {
  const item = raw as Dua & { importance?: unknown };
  return {
    ...item,
    importance: migrateImportance(item.importance),
  };
}

interface State {
  duas: Dua[];
  customCategories: string[];
  reflections: Reflection[];
  madeLog: MadeLogEntry[];
  sessionLog: SessionLogEntry[];
  reflectionLog: ReflectionLogEntry[];
  stepCompletedLog: StepCompletedLogEntry[];
  activityLog: ActivityLog;
  dayOffset: number;
  ramadanStart: string;
  onboardingOpen: boolean;
  visitCount: number;
  hasAddedDua: boolean;
  loading: boolean;
  error: string | null;
}

function load(): State {
  if (typeof window === "undefined") {
    return {
      duas: [],
      customCategories: [],
      reflections: [],
      madeLog: [],
      sessionLog: [],
      reflectionLog: [],
      stepCompletedLog: [],
      activityLog: { reflectionsWritten: 0, stepsCompleted: 0 },
      dayOffset: 0,
      ramadanStart: DEFAULT_RAMADAN_START,
      onboardingOpen: false,
      visitCount: 1,
      hasAddedDua: false,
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
    const parsedReflections = JSON.parse(localStorage.getItem(K_REFLECTIONS) || "[]");
    const parsedMadeLog = JSON.parse(localStorage.getItem(K_MADE_LOG) || "[]");
    const parsedSessionLog = JSON.parse(localStorage.getItem(K_SESSION_LOG) || "[]");
    const parsedReflectionLog = JSON.parse(localStorage.getItem(K_REFLECTION_LOG) || "[]");
    const parsedStepCompletedLog = JSON.parse(localStorage.getItem(K_STEP_COMPLETED_LOG) || "[]");
    const parsedActivityLog = JSON.parse(localStorage.getItem(K_ACTIVITY_LOG) || "null");
    if (!Array.isArray(parsedDuas) || !Array.isArray(parsedCats)) {
      throw new Error("Stored data is corrupted.");
    }
    const needsMigration = parsedDuas.some(
      (d: { importance?: unknown }) => d?.importance !== "small" && d?.importance !== "big",
    );
    const duas = parsedDuas.map(migrateDua);
    if (needsMigration) {
      localStorage.setItem(K_DUAS, JSON.stringify(duas));
    }
    const reflections: Reflection[] = Array.isArray(parsedReflections) ? parsedReflections : [];
    const reflectionLog: ReflectionLogEntry[] = Array.isArray(parsedReflectionLog)
      ? parsedReflectionLog
      : [];
    const stepCompletedLog: StepCompletedLogEntry[] = Array.isArray(parsedStepCompletedLog)
      ? parsedStepCompletedLog
      : [];
    const activityLog: ActivityLog =
      parsedActivityLog &&
      typeof parsedActivityLog === "object" &&
      typeof parsedActivityLog.reflectionsWritten === "number" &&
      typeof parsedActivityLog.stepsCompleted === "number"
        ? parsedActivityLog
        : {
            reflectionsWritten: reflectionLog.length || reflections.length,
            stepsCompleted:
              stepCompletedLog.length ||
              reflections.filter((r) => r.kind === "step" && Boolean(r.doneAt)).length,
          };
    let visitCount = Number(localStorage.getItem(K_VISIT_COUNT) || "0");
    if (!Number.isFinite(visitCount) || visitCount < 0) visitCount = 0;
    if (!countedVisit) {
      countedVisit = true;
      if (
        visitCount === 0 &&
        (localStorage.getItem(K_ONBOARDED) || localStorage.getItem(K_SEEDED))
      ) {
        visitCount = 1;
      }
      visitCount += 1;
      localStorage.setItem(K_VISIT_COUNT, String(visitCount));
    }
    const hasAddedDua = localStorage.getItem(K_USER_ADDED_DUA) === "1";
    return {
      duas,
      customCategories: parsedCats,
      reflections,
      madeLog: Array.isArray(parsedMadeLog) ? parsedMadeLog : [],
      sessionLog: Array.isArray(parsedSessionLog) ? parsedSessionLog : [],
      reflectionLog,
      stepCompletedLog,
      activityLog,
      dayOffset: Number.isFinite(rawOffset) ? rawOffset : 0,
      ramadanStart: savedRamadan && /^\d{4}-\d{2}-\d{2}$/.test(savedRamadan) ? savedRamadan : DEFAULT_RAMADAN_START,
      onboardingOpen: !hasCompletedOnboarding(),
      visitCount: Math.max(1, visitCount),
      hasAddedDua,
      loading: false,
      error: null,
    };
  } catch {
    return {
      duas: [],
      customCategories: [],
      reflections: [],
      madeLog: [],
      sessionLog: [],
      reflectionLog: [],
      stepCompletedLog: [],
      activityLog: { reflectionsWritten: 0, stepsCompleted: 0 },
      dayOffset: 0,
      ramadanStart: DEFAULT_RAMADAN_START,
      onboardingOpen: !hasCompletedOnboarding(),
      visitCount: 1,
      hasAddedDua: false,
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
    localStorage.setItem(K_REFLECTIONS, JSON.stringify(next.reflections));
    localStorage.setItem(K_MADE_LOG, JSON.stringify(next.madeLog));
    localStorage.setItem(K_SESSION_LOG, JSON.stringify(next.sessionLog));
    localStorage.setItem(K_REFLECTION_LOG, JSON.stringify(next.reflectionLog));
    localStorage.setItem(K_STEP_COMPLETED_LOG, JSON.stringify(next.stepCompletedLog));
    localStorage.setItem(K_ACTIVITY_LOG, JSON.stringify(next.activityLog));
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
    dayOffset: state.dayOffset,
    duas: state.duas,
    reflections: state.reflections,
    madeLog: state.madeLog,
    sessionLog: state.sessionLog,
    reflectionLog: state.reflectionLog,
    stepCompletedLog: state.stepCompletedLog,
    activityLog: state.activityLog,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `darajaat-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface ParsedBackup {
  duas: Dua[];
  reflections: Reflection[];
  customCategories: string[];
  madeLog: MadeLogEntry[];
  sessionLog: SessionLogEntry[];
  reflectionLog: ReflectionLogEntry[];
  stepCompletedLog: StepCompletedLogEntry[];
  activityLog: ActivityLog;
  ramadanStart?: string;
  dayOffset?: number;
}

export type ParseBackupResult =
  | { ok: true; data: ParsedBackup }
  | { ok: false; error: string };

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isValidIsoDate(v: unknown): v is string {
  return typeof v === "string" && v.trim() !== "" && !Number.isNaN(new Date(v).getTime());
}

function normalizeImportedImportance(raw: unknown): Importance | null {
  if (raw === undefined || raw === null) return "small";
  if (typeof raw !== "string") return null;
  const lower = raw.trim().toLowerCase();
  if (lower === "small" || lower === "normal") return "small";
  if (lower === "big" || lower === "high" || lower === "urgent") return "big";
  return null;
}

export function parseImportJson(rawText: string): ParseBackupResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: "This file is not valid JSON." };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: "This file does not look like a Darajaat backup." };
  }

  if (!Array.isArray(parsed.duas)) {
    return { ok: false, error: "Missing a valid 'duas' list in this file." };
  }

  const duas: Dua[] = [];
  for (let i = 0; i < parsed.duas.length; i++) {
    const raw = parsed.duas[i];
    if (!isPlainObject(raw)) {
      return { ok: false, error: `Dua #${i + 1} is not a valid object.` };
    }
    if (typeof raw.id !== "string" || !raw.id.trim()) {
      return { ok: false, error: `Dua #${i + 1} is missing a valid 'id'.` };
    }
    if (typeof raw.text !== "string" || !raw.text.trim()) {
      return { ok: false, error: `Dua #${i + 1} is missing its text.` };
    }
    if (typeof raw.category !== "string" || !raw.category.trim()) {
      return { ok: false, error: `Dua #${i + 1} is missing a category.` };
    }
    if (!isValidIsoDate(raw.createdAt)) {
      return { ok: false, error: `Dua #${i + 1} has an invalid 'createdAt' date.` };
    }
    const importance = normalizeImportedImportance(raw.importance);
    if (!importance) {
      return { ok: false, error: `Dua #${i + 1} has an invalid importance value.` };
    }
    const status = raw.status ?? "active";
    if (status !== "active" && status !== "answered") {
      return { ok: false, error: `Dua #${i + 1} has an invalid status.` };
    }
    if (raw.allahNameId !== undefined && typeof raw.allahNameId !== "number") {
      return { ok: false, error: `Dua #${i + 1} has an invalid Name of Allah id.` };
    }
    if (raw.lastMadeAt !== undefined && raw.lastMadeAt !== null && !isValidIsoDate(raw.lastMadeAt)) {
      return { ok: false, error: `Dua #${i + 1} has an invalid 'lastMadeAt' date.` };
    }
    if (raw.answeredAt !== undefined && raw.answeredAt !== null && !isValidIsoDate(raw.answeredAt)) {
      return { ok: false, error: `Dua #${i + 1} has an invalid 'answeredAt' date.` };
    }

    // Explicitly ignore any legacy deadline field
    const cleanDua: Dua = {
      id: raw.id,
      text: raw.text,
      category: raw.category,
      importance,
      createdAt: raw.createdAt,
      status,
      ...(typeof raw.allahNameId === "number" ? { allahNameId: raw.allahNameId } : {}),
      ...(raw.lastMadeAt !== undefined ? { lastMadeAt: raw.lastMadeAt as string | null } : {}),
      ...(typeof raw.answeredNote === "string" ? { answeredNote: raw.answeredNote } : {}),
      ...(typeof raw.answeredAt === "string" ? { answeredAt: raw.answeredAt } : {}),
    };
    duas.push(cleanDua);
  }

  const reflections: Reflection[] = [];
  if (parsed.reflections !== undefined) {
    if (!Array.isArray(parsed.reflections)) {
      return { ok: false, error: "'reflections' must be an array." };
    }
    for (let i = 0; i < parsed.reflections.length; i++) {
      const raw = parsed.reflections[i];
      if (!isPlainObject(raw)) {
        return { ok: false, error: `Reflection #${i + 1} is not a valid object.` };
      }
      if (typeof raw.id !== "string" || !raw.id.trim()) {
        return { ok: false, error: `Reflection #${i + 1} is missing a valid 'id'.` };
      }
      if (raw.kind !== "reflection" && raw.kind !== "step") {
        return { ok: false, error: `Reflection #${i + 1} must be 'reflection' or 'step'.` };
      }
      if (typeof raw.text !== "string" || !raw.text.trim()) {
        return { ok: false, error: `Reflection #${i + 1} is missing its text.` };
      }
      if (!isValidIsoDate(raw.createdAt)) {
        return { ok: false, error: `Reflection #${i + 1} has an invalid 'createdAt' date.` };
      }
      if (raw.question !== undefined && raw.question !== null && typeof raw.question !== "string") {
        return { ok: false, error: `Reflection #${i + 1} has an invalid 'question'.` };
      }
      if (raw.duaId !== undefined && raw.duaId !== null && typeof raw.duaId !== "string") {
        return { ok: false, error: `Reflection #${i + 1} has an invalid 'duaId'.` };
      }
      if (raw.doneAt !== undefined && raw.doneAt !== null && !isValidIsoDate(raw.doneAt)) {
        return { ok: false, error: `Reflection #${i + 1} has an invalid 'doneAt' date.` };
      }

      reflections.push({
        id: raw.id,
        kind: raw.kind,
        question: raw.question ?? null,
        text: raw.text,
        duaId: raw.duaId ?? null,
        createdAt: raw.createdAt,
        doneAt: raw.doneAt ?? null,
      });
    }
  }

  let customCategories: string[] = [];
  if (parsed.customCategories !== undefined) {
    if (!Array.isArray(parsed.customCategories) || !parsed.customCategories.every((c) => typeof c === "string" && c.trim())) {
      return { ok: false, error: "'customCategories' must be a list of category names." };
    }
    customCategories = parsed.customCategories.map((c) => c.trim());
  }

  let madeLog: MadeLogEntry[] = [];
  if (parsed.madeLog !== undefined) {
    if (!Array.isArray(parsed.madeLog)) {
      return { ok: false, error: "'madeLog' must be an array." };
    }
    for (let i = 0; i < parsed.madeLog.length; i++) {
      const e = parsed.madeLog[i];
      if (!isPlainObject(e) || typeof e.duaId !== "string" || typeof e.category !== "string" || !isValidIsoDate(e.timestamp)) {
        return { ok: false, error: `Activity log entry (madeLog #${i + 1}) is invalid.` };
      }
      madeLog.push({
        duaId: e.duaId,
        category: e.category,
        ...(typeof e.nameId === "number" ? { nameId: e.nameId } : {}),
        timestamp: e.timestamp,
      });
    }
  }

  let sessionLog: SessionLogEntry[] = [];
  if (parsed.sessionLog !== undefined) {
    if (!Array.isArray(parsed.sessionLog)) {
      return { ok: false, error: "'sessionLog' must be an array." };
    }
    for (let i = 0; i < parsed.sessionLog.length; i++) {
      const e = parsed.sessionLog[i];
      if (!isPlainObject(e) || !isValidIsoDate(e.startedAt) || !isValidIsoDate(e.endedAt) || typeof e.duaCount !== "number") {
        return { ok: false, error: `Session log entry #${i + 1} is invalid.` };
      }
      sessionLog.push({
        startedAt: e.startedAt,
        endedAt: e.endedAt,
        duaCount: e.duaCount,
      });
    }
  }

  let reflectionLog: ReflectionLogEntry[] = [];
  if (parsed.reflectionLog !== undefined) {
    if (!Array.isArray(parsed.reflectionLog)) {
      return { ok: false, error: "'reflectionLog' must be an array." };
    }
    for (let i = 0; i < parsed.reflectionLog.length; i++) {
      const e = parsed.reflectionLog[i];
      if (!isPlainObject(e) || typeof e.reflectionId !== "string" || (e.kind !== "reflection" && e.kind !== "step") || !isValidIsoDate(e.timestamp)) {
        return { ok: false, error: `Reflection log entry #${i + 1} is invalid.` };
      }
      reflectionLog.push({
        reflectionId: e.reflectionId,
        kind: e.kind,
        timestamp: e.timestamp,
      });
    }
  } else if (reflections.length > 0) {
    reflectionLog = reflections.map((r) => ({
      reflectionId: r.id,
      kind: r.kind,
      timestamp: r.createdAt,
    }));
  }

  let stepCompletedLog: StepCompletedLogEntry[] = [];
  if (parsed.stepCompletedLog !== undefined) {
    if (!Array.isArray(parsed.stepCompletedLog)) {
      return { ok: false, error: "'stepCompletedLog' must be an array." };
    }
    for (let i = 0; i < parsed.stepCompletedLog.length; i++) {
      const e = parsed.stepCompletedLog[i];
      if (!isPlainObject(e) || typeof e.reflectionId !== "string" || !isValidIsoDate(e.timestamp)) {
        return { ok: false, error: `Step completion log entry #${i + 1} is invalid.` };
      }
      stepCompletedLog.push({
        reflectionId: e.reflectionId,
        timestamp: e.timestamp,
      });
    }
  } else if (reflections.length > 0) {
    stepCompletedLog = reflections
      .filter((r) => r.kind === "step" && Boolean(r.doneAt))
      .map((r) => ({ reflectionId: r.id, timestamp: r.doneAt! }));
  }

  let activityLog: ActivityLog = {
    reflectionsWritten: reflectionLog.length,
    stepsCompleted: stepCompletedLog.length,
  };
  if (parsed.activityLog !== undefined) {
    if (
      !isPlainObject(parsed.activityLog) ||
      typeof parsed.activityLog.reflectionsWritten !== "number" ||
      typeof parsed.activityLog.stepsCompleted !== "number"
    ) {
      return { ok: false, error: "'activityLog' summary is invalid." };
    }
    activityLog = {
      reflectionsWritten: parsed.activityLog.reflectionsWritten,
      stepsCompleted: parsed.activityLog.stepsCompleted,
    };
  }

  let ramadanStart: string | undefined;
  if (parsed.ramadanStart !== undefined) {
    if (typeof parsed.ramadanStart !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(parsed.ramadanStart)) {
      return { ok: false, error: "'ramadanStart' must be in YYYY-MM-DD format." };
    }
    ramadanStart = parsed.ramadanStart;
  }

  let dayOffset: number | undefined;
  if (parsed.dayOffset !== undefined) {
    if (typeof parsed.dayOffset !== "number" || !Number.isFinite(parsed.dayOffset)) {
      return { ok: false, error: "'dayOffset' must be a valid number." };
    }
    dayOffset = parsed.dayOffset;
  }

  return {
    ok: true,
    data: {
      duas,
      reflections,
      customCategories,
      madeLog,
      sessionLog,
      reflectionLog,
      stepCompletedLog,
      activityLog,
      ramadanStart,
      dayOffset,
    },
  };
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
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(K_USER_ADDED_DUA, "1");
      } catch {
        // handled by set() below if storage is unavailable
      }
    }
    set({ ...state, duas: [dua, ...state.duas], hasAddedDua: true });
    return dua;
  },
  update(id: string, patch: Partial<Dua>) {
    set({ ...state, duas: state.duas.map((d) => (d.id === id ? { ...d, ...patch } : d)) });
  },
  remove(id: string) {
    set({ ...state, duas: state.duas.filter((d) => d.id !== id) });
  },
  markMade(id: string) {
    const timestamp = new Date(getAppNow()).toISOString();
    const dua = state.duas.find((d) => d.id === id);
    const duas = state.duas.map((d) => (d.id === id ? { ...d, lastMadeAt: timestamp } : d));
    const madeLog = dua
      ? [
          ...state.madeLog,
          {
            duaId: dua.id,
            category: dua.category,
            nameId: dua.allahNameId,
            timestamp,
          },
        ]
      : state.madeLog;
    set({ ...state, duas, madeLog });
  },
  logSession(startedAt: string, duaCount: number) {
    const endedAt = new Date(getAppNow()).toISOString();
    const entry: SessionLogEntry = { startedAt, endedAt, duaCount };
    set({ ...state, sessionLog: [...state.sessionLog, entry] });
  },
  addReflection(r: Omit<Reflection, "id" | "createdAt" | "doneAt">) {
    const createdAt = new Date(getAppNow()).toISOString();
    const reflection: Reflection = {
      ...r,
      id: crypto.randomUUID(),
      createdAt,
      doneAt: null,
    };
    const logEntry: ReflectionLogEntry = {
      reflectionId: reflection.id,
      kind: reflection.kind,
      timestamp: createdAt,
    };
    set({
      ...state,
      reflections: [reflection, ...state.reflections],
      reflectionLog: [...state.reflectionLog, logEntry],
      activityLog: {
        ...state.activityLog,
        reflectionsWritten: state.activityLog.reflectionsWritten + 1,
      },
    });
    return reflection;
  },
  updateReflection(id: string, patch: Partial<Pick<Reflection, "kind" | "question" | "text" | "duaId">>) {
    set({
      ...state,
      reflections: state.reflections.map((r) => {
        if (r.id !== id) return r;
        const nextKind = patch.kind ?? r.kind;
        return {
          ...r,
          ...patch,
          doneAt: nextKind === "step" ? r.doneAt : null,
        };
      }),
    });
  },
  removeReflection(id: string) {
    set({
      ...state,
      reflections: state.reflections.filter((r) => r.id !== id),
    });
  },
  toggleStepDone(id: string) {
    const target = state.reflections.find((r) => r.id === id);
    if (!target || target.kind !== "step") return;
    const nowIso = new Date(getAppNow()).toISOString();
    const markingDone = !target.doneAt;
    const reflections = state.reflections.map((r) =>
      r.id === id ? { ...r, doneAt: markingDone ? nowIso : null } : r,
    );
    let stepCompletedLog = state.stepCompletedLog;
    let stepsCompleted = state.activityLog.stepsCompleted;
    if (markingDone) {
      stepCompletedLog = [...stepCompletedLog, { reflectionId: id, timestamp: nowIso }];
      stepsCompleted += 1;
    } else {
      const idx = [...stepCompletedLog].reverse().findIndex((e) => e.reflectionId === id);
      if (idx !== -1) {
        const removeIdx = stepCompletedLog.length - 1 - idx;
        stepCompletedLog = [
          ...stepCompletedLog.slice(0, removeIdx),
          ...stepCompletedLog.slice(removeIdx + 1),
        ];
      }
      stepsCompleted = Math.max(0, stepsCompleted - 1);
    }
    set({
      ...state,
      reflections,
      stepCompletedLog,
      activityLog: {
        ...state.activityLog,
        stepsCompleted,
      },
    });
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
  openOnboarding() {
    state = { ...state, onboardingOpen: true };
    notify();
  },
  completeOnboarding() {
    markOnboardingComplete();
    state = { ...state, onboardingOpen: false };
    notify();
  },
  importBackup(backup: ParsedBackup, mode: "merge" | "replace") {
    markOnboardingComplete();
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(K_SEEDED, "1");
      } catch {
        // handled by set() below
      }
    }

    if (mode === "replace") {
      set({
        ...state,
        onboardingOpen: false,
        duas: backup.duas,
        reflections: backup.reflections,
        customCategories: backup.customCategories,
        madeLog: backup.madeLog,
        sessionLog: backup.sessionLog,
        reflectionLog: backup.reflectionLog,
        stepCompletedLog: backup.stepCompletedLog,
        activityLog: backup.activityLog,
        ramadanStart: backup.ramadanStart ?? DEFAULT_RAMADAN_START,
        dayOffset: backup.dayOffset ?? 0,
      });
      return;
    }

    const existingDuaIds = new Set(state.duas.map((d) => d.id));
    const addedDuas = backup.duas.filter((d) => !existingDuaIds.has(d.id));
    const duas = [...state.duas, ...addedDuas];

    const existingReflectionIds = new Set(state.reflections.map((r) => r.id));
    const addedReflections = backup.reflections.filter((r) => !existingReflectionIds.has(r.id));
    const reflections = [...state.reflections, ...addedReflections];

    const existingCatKeys = new Set(
      [...PRESET_CATEGORIES, ...state.customCategories].map((c) => c.toLowerCase()),
    );
    const addedCategories: string[] = [];
    for (const c of backup.customCategories) {
      const key = c.toLowerCase();
      if (!existingCatKeys.has(key)) {
        existingCatKeys.add(key);
        addedCategories.push(c);
      }
    }
    const customCategories = [...state.customCategories, ...addedCategories];

    const madeKeys = new Set(state.madeLog.map((e) => `${e.duaId}|${e.timestamp}`));
    const addedMade = backup.madeLog.filter((e) => {
      const k = `${e.duaId}|${e.timestamp}`;
      if (madeKeys.has(k)) return false;
      madeKeys.add(k);
      return true;
    });
    const madeLog = [...state.madeLog, ...addedMade];

    const sessionKeys = new Set(state.sessionLog.map((e) => `${e.startedAt}|${e.endedAt}`));
    const addedSessions = backup.sessionLog.filter((e) => {
      const k = `${e.startedAt}|${e.endedAt}`;
      if (sessionKeys.has(k)) return false;
      sessionKeys.add(k);
      return true;
    });
    const sessionLog = [...state.sessionLog, ...addedSessions];

    const reflectionLogIds = new Set(state.reflectionLog.map((e) => e.reflectionId));
    const addedReflectionLog = backup.reflectionLog.filter((e) => {
      if (existingReflectionIds.has(e.reflectionId) || reflectionLogIds.has(e.reflectionId)) {
        return false;
      }
      reflectionLogIds.add(e.reflectionId);
      return true;
    });
    const reflectionLog = [...state.reflectionLog, ...addedReflectionLog];

    const stepKeys = new Set(state.stepCompletedLog.map((e) => `${e.reflectionId}|${e.timestamp}`));
    const addedSteps = backup.stepCompletedLog.filter((e) => {
      const k = `${e.reflectionId}|${e.timestamp}`;
      if (existingReflectionIds.has(e.reflectionId) || stepKeys.has(k)) return false;
      stepKeys.add(k);
      return true;
    });
    const stepCompletedLog = [...state.stepCompletedLog, ...addedSteps];

    const activityLog: ActivityLog = {
      reflectionsWritten: state.activityLog.reflectionsWritten + addedReflectionLog.length,
      stepsCompleted: state.activityLog.stepsCompleted + addedSteps.length,
    };

    set({
      ...state,
      onboardingOpen: false,
      duas,
      reflections,
      customCategories,
      madeLog,
      sessionLog,
      reflectionLog,
      stepCompletedLog,
      activityLog,
    });
  },
};

const IMPORTANCE_WEIGHT: Record<Importance, number> = { small: 0, big: 20 };

export function formatAddedDate(raw: string): string {
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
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
  const ageDays = daysSinceLastMade(d, now);
  return IMPORTANCE_WEIGHT[d.importance] + Math.min(ageDays, 10) * 3;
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

export function sessionWeight(d: Dua, now = getAppNow()): number {
  const ageDays = daysSinceLastMade(d, now);
  return (d.importance === "big" ? 3 : 1) + Math.min(ageDays, 10) * 0.3;
}

export function selectSessionDuas(duas: Dua[], count: number, now = getAppNow()): Dua[] {
  const pool = duas
    .filter((d) => d.status === "active")
    .map((dua) => ({ dua, weight: sessionWeight(dua, now) }));
  const target = Math.min(count, pool.length);
  const picked: Dua[] = [];
  while (picked.length < target && pool.length > 0) {
    const total = pool.reduce((sum, item) => sum + item.weight, 0);
    let r = Math.random() * total;
    let chosenIdx = pool.length - 1;
    for (let i = 0; i < pool.length; i++) {
      r -= pool[i].weight;
      if (r <= 0) {
        chosenIdx = i;
        break;
      }
    }
    picked.push(pool[chosenIdx].dua);
    pool.splice(chosenIdx, 1);
  }
  return picked;
}

export function relativeMade(d: Dua, now = getAppNow()): string | null {
  const days = daysSinceLastMade(d, now);
  if (days <= 0) return null;
  if (days === 1) return "Not made for 1 day";
  return `Not made for ${days} days`;
}
