import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import {
  actions,
  byPriority,
  getAppNow,
  PRESET_CATEGORIES,
  tileSize,
  useStore,
  type Dua,
} from "@/lib/store";
import { AppHeader } from "@/components/app-header";
import { DuaTile } from "@/components/dua-tile";
import { DuaEditor } from "@/components/dua-editor";
import { AnswerSheet } from "@/components/answer-sheet";
import { DeviceFooter } from "@/components/device-footer";
import { dismissPWAInstall, promptPWAInstall, usePWAInstall } from "@/lib/pwa-install";
import { cn } from "@/lib/utils";

export default function Home({ editor }: { editor?: "new" | string }) {
  const {
    duas,
    customCategories,
    dayOffset,
    onboardingOpen,
    visitCount,
    hasAddedDua,
    loading,
    error,
  } = useStore();
  const { deferredPrompt, isStandalone, isInstalled, isIOSSafari, isDismissed } = usePWAInstall();
  const [, navigate] = useLocation();
  const [filter, setFilter] = useState("All");
  const [answering, setAnswering] = useState<Dua | null>(null);

  const appNow = getAppNow(dayOffset);
  const ranked = useMemo(() => byPriority(duas, appNow), [duas, appNow]);
  const visible = filter === "All" ? ranked : ranked.filter((r) => r.dua.category === filter);
  const cats = ["All", ...PRESET_CATEGORIES, ...customCategories];
  const editing = editor && editor !== "new" ? duas.find((d) => d.id === editor) : undefined;
  const isEditorOpen = Boolean(editor && (editor === "new" || editing));

  const installEligible =
    !onboardingOpen &&
    !isEditorOpen &&
    !isStandalone &&
    !isInstalled &&
    !isDismissed &&
    (hasAddedDua || visitCount >= 2);
  const showAndroidInstall = installEligible && deferredPrompt !== null;
  const showIOSInstall = installEligible && deferredPrompt === null && isIOSSafari;

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 bg-white min-h-dvh">
      <AppHeader active="board" />

      {(showAndroidInstall || showIOSInstall) && (
        <div
          className="mt-3 mb-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6B6B6B]"
          data-testid="section-install-prompt"
        >
          {showAndroidInstall ? (
            <>
              <span>Install Darajaat on your home screen</span>
              <button
                type="button"
                onClick={() => void promptPWAInstall()}
                className="min-h-[44px] -my-2 inline-flex items-center text-xs text-[#161616] underline underline-offset-4 hover:text-[#6B6B6B] transition-colors"
                data-testid="button-install-prompt"
              >
                Install
              </button>
              <button
                type="button"
                onClick={() => dismissPWAInstall()}
                className="min-h-[44px] -my-2 inline-flex items-center text-xs text-[#6B6B6B] underline underline-offset-4 hover:text-[#161616] transition-colors"
                data-testid="button-install-not-now"
              >
                Not now
              </button>
            </>
          ) : (
            <>
              <span>To install: tap Share, then Add to Home Screen</span>
              <button
                type="button"
                onClick={() => dismissPWAInstall()}
                className="min-h-[44px] -my-2 inline-flex items-center text-xs text-[#161616] underline underline-offset-4 hover:text-[#6B6B6B] transition-colors"
                data-testid="button-install-got-it"
              >
                Got it
              </button>
            </>
          )}
        </div>
      )}

      {error && (
        <div
          role="alert"
          data-testid="status-storage-error"
          className="mt-4 rounded-[4px] border border-[#C23B20] bg-white px-4 py-4 flex flex-wrap items-center justify-between gap-4"
        >
          <p className="text-sm text-[#161616]">{error}</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => actions.reload()}
              className="min-h-[44px] text-xs font-medium uppercase tracking-[0.08em] text-[#161616] underline underline-offset-4"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => actions.clearError()}
              className="min-h-[44px] text-xs text-[#6B6B6B] underline underline-offset-4 hover:text-[#161616]"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <nav
        aria-label="Filter duas by category"
        className="sticky top-0 z-20 -mx-4 px-4 md:mx-0 md:px-0 py-1 bg-white border-b border-[#E5E5E5]"
      >
        <div className="flex gap-6 overflow-x-auto scrollbar-none">
          {cats.map((c) => {
            const active = filter === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(c)}
                data-testid={`button-filter-${c}`}
                className={cn(
                  "shrink-0 min-h-[44px] inline-flex items-center text-xs font-medium uppercase tracking-[0.08em] transition-colors",
                  active
                    ? "text-[#161616] underline underline-offset-4 decoration-2"
                    : "text-[#6B6B6B] hover:text-[#161616]",
                )}
              >
                {c}
              </button>
            );
          })}
        </div>
      </nav>

      <main className="mt-4 pb-2">
        {loading ? (
          <div
            role="status"
            aria-label="Loading duas"
            data-testid="status-loading-board"
            className="grid grid-cols-2 md:grid-cols-4 auto-rows-[10.5rem] md:auto-rows-[11rem] gap-2 md:gap-4"
          >
            <div className="col-span-full row-span-2 rounded-[4px] bg-[#F7F7F5]" />
            <div className="col-span-2 row-span-1 rounded-[4px] bg-[#F7F7F5]" />
            <div className="col-span-1 row-span-1 rounded-[4px] bg-[#F7F7F5]" />
            <div className="col-span-1 row-span-1 rounded-[4px] bg-[#F7F7F5]" />
          </div>
        ) : visible.length === 0 ? (
          <div className="py-16 px-6 border border-[#E5E5E5] rounded-[4px]" data-testid="status-empty-board">
            <p className="font-editorial text-2xl font-medium text-[#161616] max-w-md leading-snug">
              {filter === "All"
                ? "Your board is quiet. Begin with one dua you are carrying today."
                : `No active duas in ${filter} yet.`}
            </p>
            <button
              type="button"
              onClick={() => navigate("/dua/new")}
              className="mt-6 min-h-[44px] rounded-[4px] bg-[#161616] text-white px-6 py-3 text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#2C2C2C] transition-colors"
              data-testid="button-empty-add"
            >
              Add a dua
            </button>
          </div>
        ) : (
          <div
            key={filter}
            className="grid grid-cols-2 md:grid-cols-4 auto-rows-[10.5rem] md:auto-rows-[11rem] grid-flow-dense gap-2 md:gap-4"
          >
            {visible.map((r) => (
              <DuaTile
                key={r.dua.id}
                dua={r.dua}
                size={tileSize(r.score)}
                now={appNow}
                onOpen={() => navigate(`/dua/${r.dua.id}/edit`)}
                onMarkAnswered={() => setAnswering(r.dua)}
              />
            ))}
          </div>
        )}
      </main>

      <DeviceFooter />

      {!onboardingOpen && !isEditorOpen && !answering && (
        <div
          className="fixed inset-x-0 bottom-0 z-30 bg-white border-t border-[#E5E5E5]"
          data-testid="bar-board-actions"
        >
          <div className="max-w-5xl mx-auto px-4 md:px-8 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] flex items-center gap-3">
            <Link
              href="/session"
              data-testid="link-session"
              className={cn(
                "flex-1 min-h-[48px] inline-flex items-center justify-center rounded-[4px] bg-[#161616] text-white px-5 py-3 text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#2C2C2C] transition-colors whitespace-nowrap",
                ranked.length === 0 && "pointer-events-none opacity-40",
              )}
            >
              Begin dua session
            </Link>
            <button
              type="button"
              onClick={() => navigate("/dua/new")}
              aria-label="Add a dua"
              data-testid="button-add-dua"
              className="shrink-0 w-12 h-12 min-w-[44px] min-h-[44px] rounded-[4px] bg-[#161616] text-white grid place-items-center hover:bg-[#2C2C2C] transition-colors"
            >
              <Plus className="w-5 h-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {editor && (editor === "new" || editing) && (
          <DuaEditor key={editor} dua={editing} onClose={() => navigate("/")} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {answering && (
          <AnswerSheet key={answering.id} dua={answering} onClose={() => setAnswering(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
