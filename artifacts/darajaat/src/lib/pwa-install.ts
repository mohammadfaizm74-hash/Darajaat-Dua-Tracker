import { useSyncExternalStore } from "react";

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const K_INSTALL_DISMISSED_AT = "darajaat.installDismissedAt";
const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

interface InstallState {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isStandalone: boolean;
  isInstalled: boolean;
  isIOSSafari: boolean;
  isMacSafari: boolean;
  isDismissed: boolean;
}

function checkStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

function checkIOSSafari(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isIOS =
    /iPhone|iPad|iPod/i.test(ua) ||
    (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);
  if (!isIOS) return false;
  return /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(ua);
}

function checkMacSafari(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  return (
    /Macintosh|Mac OS X/i.test(ua) &&
    /Safari/i.test(ua) &&
    !/Chrome|Chromium|Edg|Firefox|OPR/i.test(ua)
  );
}

function readIsDismissed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem(K_INSTALL_DISMISSED_AT);
    if (!raw) return false;
    const ts = Number(raw);
    if (!Number.isFinite(ts)) return false;
    return Date.now() - ts < FOURTEEN_DAYS_MS;
  } catch {
    return false;
  }
}

let state: InstallState = {
  deferredPrompt: null,
  isStandalone: checkStandalone(),
  isInstalled: false,
  isIOSSafari: checkIOSSafari(),
  isMacSafari: checkMacSafari(),
  isDismissed: readIsDismissed(),
};

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    state = { ...state, deferredPrompt: e as BeforeInstallPromptEvent };
    notify();
  });

  window.addEventListener("appinstalled", () => {
    state = { ...state, deferredPrompt: null, isInstalled: true };
    notify();
  });

  const media = window.matchMedia("(display-mode: standalone)");
  const onDisplayModeChange = () => {
    state = { ...state, isStandalone: checkStandalone() };
    notify();
  };
  media.addEventListener("change", onDisplayModeChange);
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function usePWAInstall() {
  return useSyncExternalStore(subscribe, () => state);
}

export async function promptPWAInstall(): Promise<"accepted" | "dismissed" | "unavailable"> {
  const promptEvent = state.deferredPrompt;
  if (!promptEvent) return "unavailable";
  await promptEvent.prompt();
  const { outcome } = await promptEvent.userChoice;
  state = {
    ...state,
    deferredPrompt: null,
    isInstalled: outcome === "accepted" ? true : state.isInstalled,
  };
  notify();
  return outcome;
}

export function dismissPWAInstall() {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(K_INSTALL_DISMISSED_AT, String(Date.now()));
    } catch {
      // session fallback below
    }
  }
  state = { ...state, isDismissed: true };
  notify();
}
