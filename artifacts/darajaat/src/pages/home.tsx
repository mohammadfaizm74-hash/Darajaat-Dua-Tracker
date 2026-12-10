import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import {
  actions,
  byPriority,
  daysUntilStartOfDay,
  DEFAULT_RAMADAN_START,
  getAppNow,
  PRESET_CATEGORIES,
  tileSize,
  useStore,
  type Dua,
} from "@/lib/store";
import { DuaTile } from "@/components/dua-tile";
import { DuaEditor } from "@/components/dua-editor";
import { AnswerSheet } from "@/components/answer-sheet";
import { DeviceFooter } from "@/components/device-footer";
import { cn } from "@/lib/utils";

function formatRamadanCountdown(days: number): string {
  if (days > 1) return `Ramadan begins in ${days} days`;
  if (days === 1) return "Ramadan begins tomorrow";
  if (days === 0) return "Ramadan begins today";
  if (days >= -29) return `Day ${Math.abs(days) + 1} of Ramadan`;
  return `Ramadan began ${Math.abs(days)} days ago`;
}

export default function Home({ editor }: { editor?: "new" | string }) {
  const { duas, customCategories, dayOffset, ramadanStart, loading, error } = useStore();
  const [, navigate] = useLocation();
  const [filter, setFilter] = useState("All");
  const [answering, setAnswering] = useState<Dua | null>(null);
  const [editingRamadan, setEditingRamadan] = useState(false);

  const appNow = getAppNow(dayOffset);
  const ranked = useMemo(() => byPriority(duas, appNow), [duas, appNow]);
  const visible = filter === "All" ? ranked : ranked.filter((r) => r.dua.category === filter);
  const answeredCount = duas.filter((d) => d.status === "answered").length;
  const cats = ["All", ...PRESET_CATEGORIES, ...customCategories];
  const editing = editor && editor !== "new" ? duas.find((d) => d.id === editor) : undefined;
  const ramadanDays = daysUntilStartOfDay(ramadanStart, appNow);

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 bg-white min-h-dvh">
      <header className="pt-8 md:pt-12 pb-6">
        <div className="flex items-baseline gap-3">
          <h1 className="font-editorial text-[40px] md:text-[52px] font-semibold text-[#161616] leading-none tracking-[-0.02em]">
            Darajaat
          </h1>
          <span className="font-arabic text-xl md:text-2xl text-[#6B6B6B]" dir="rtl">
            درجات
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6B6B6B]">
          {editingRamadan ? (
            <div className="flex flex-wrap items-center gap-3 py-1">
              <label htmlFor="ramadan-start-input" className="sr-only">
                Ramadan start date
              </label>
              <input
                id="ramadan-start-input"
                type="date"
                value={ramadanStart}
                onChange={(e) => actions.setRamadanStart(e.target.value)}
                className="min-h-[44px] rounded-[4px] border border-[#D4D4D4] bg-white px-3 py-2 text-xs text-[#161616] outline-none focus:border-[#161616]"
                data-testid="input-ramadan-start"
              />
              <button
                type="button"
                onClick={() => setEditingRamadan(false)}
                className="min-h-[44px] px-2 text-xs font-medium text-[#161616] underline underline-offset-4"
                data-testid="button-done-ramadan-date"
              >
                Done
              </button>
              {ramadanStart !== DEFAULT_RAMADAN_START && (
                <button
                  type="button"
                  onClick={() => actions.resetRamadanStart()}
                  className="min-h-[44px] px-2 text-xs text-[#6B6B6B] underline underline-offset-4 hover:text-[#161616]"
                  data-testid="button-reset-ramadan-date"
                >
                  Reset
                </button>
              )}
            </div>
          ) : (
            <>
              <span data-testid="text-ramadan-countdown">{formatRamadanCountdown(ramadanDays)}</span>
              <button
                type="button"
                onClick={() => setEditingRamadan(true)}
                className="min-h-[44px] -my-2 inline-flex items-center text-xs text-[#6B6B6B] underline underline-offset-4 hover:text-[#161616]"
                data-testid="button-edit-ramadan-date"
              >
                Edit date
              </button>
            </>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-6">
          <Link
            href="/session"
            data-testid="link-session"
            className={cn(
              "min-h-[44px] inline-flex items-center justify-center rounded-[4px] bg-[#161616] text-white px-5 py-3 text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#2C2C2C] transition-colors",
              ranked.length === 0 && "pointer-events-none opacity-40",
            )}
          >
            Begin Dua session
          </Link>
          <Link
            href="/barakah"
            data-testid="link-barakah"
            className="min-h-[44px] inline-flex items-center text-sm text-[#161616] underline underline-offset-4 hover:text-[#6B6B6B] transition-colors"
          >
            Barakah ({answeredCount})
          </Link>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          data-testid="status-storage-error"
          className="mb-6 rounded-[4px] border border-[#C23B20] bg-white px-4 py-4 flex flex-wrap items-center justify-between gap-4"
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
        className="sticky top-0 z-20 -mx-4 px-4 md:mx-0 md:px-0 py-1 bg-white border-y border-[#E5E5E5]"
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

      <main className="mt-6 pb-[calc(5rem+env(safe-area-inset-bottom))]">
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

      <button
        type="button"
        onClick={() => navigate("/dua/new")}
        aria-label="Add a dua"
        data-testid="button-add-dua"
        className="fixed z-30 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] right-4 md:right-8 w-14 h-14 min-w-[44px] min-h-[44px] rounded-[4px] bg-[#161616] text-white grid place-items-center hover:bg-[#2C2C2C] transition-colors"
      >
        <Plus className="w-6 h-6" strokeWidth={1.75} />
      </button>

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
