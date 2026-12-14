import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { categoryPalette, getAppNow, useStore, type CategoryPaletteEntry } from "@/lib/store";
import { getName, type AllahName } from "@/lib/names";
import { cn } from "@/lib/utils";

const DAY_MS = 86400000;

interface WeekCard {
  id: string;
  palette: CategoryPaletteEntry;
  content: React.ReactNode;
}

function formatDateRange(start: Date, end: Date): string {
  const sameYear = start.getFullYear() === end.getFullYear();
  const sameMonth = sameYear && start.getMonth() === end.getMonth();
  if (sameMonth) {
    return `${start.getDate()} – ${end.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })}`;
  }
  if (sameYear) {
    return `${start.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
    })} – ${end.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })}`;
  }
  return `${start.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })} – ${end.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;
}

export default function Week() {
  const { duas, madeLog, sessionLog, reflectionLog, stepCompletedLog, dayOffset } = useStore();
  const [idx, setIdx] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const summary = useMemo(() => {
    const now = getAppNow(dayOffset);
    const d = new Date(now);
    const todayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const windowStart = todayStart - 6 * DAY_MS;
    const windowEnd = todayStart + DAY_MS;

    const inWeek = (isoStr: string | null | undefined): boolean => {
      if (!isoStr) return false;
      const t = new Date(isoStr).getTime();
      return Number.isFinite(t) && t >= windowStart && t < windowEnd;
    };

    const madeInWeek = madeLog.filter((e) => inWeek(e.timestamp));
    const sessionsInWeek = sessionLog.filter((e) => inWeek(e.endedAt));
    const duasMadeCount = madeInWeek.length;
    const sessionsCount = sessionsInWeek.length;

    const daysMade = Array.from({ length: 7 }, (_, dayIdx) => {
      const start = windowStart + dayIdx * DAY_MS;
      const end = start + DAY_MS;
      return madeInWeek.some((e) => {
        const t = new Date(e.timestamp).getTime();
        return t >= start && t < end;
      });
    });
    const daysMadeCount = daysMade.filter(Boolean).length;

    const catCounts = new Map<string, number>();
    for (const e of madeInWeek) {
      catCounts.set(e.category, (catCounts.get(e.category) ?? 0) + 1);
    }
    let topCategory: { name: string; count: number } | null = null;
    for (const [name, count] of catCounts.entries()) {
      if (!topCategory || count > topCategory.count) {
        topCategory = { name, count };
      }
    }

    const nameCounts = new Map<number, number>();
    for (const e of madeInWeek) {
      if (typeof e.nameId === "number") {
        nameCounts.set(e.nameId, (nameCounts.get(e.nameId) ?? 0) + 1);
      }
    }
    let topName: { name: AllahName; count: number } | null = null;
    for (const [id, count] of nameCounts.entries()) {
      const resolved = getName(id);
      if (resolved && (!topName || count > topName.count)) {
        topName = { name: resolved, count };
      }
    }

    const duasAddedCount = duas.filter((item) => inWeek(item.createdAt)).length;
    const duasAnsweredCount = duas.filter(
      (item) => item.status === "answered" && inWeek(item.answeredAt),
    ).length;

    const reflectionsWrittenCount = reflectionLog.filter((e) => inWeek(e.timestamp)).length;
    const stepsCompletedCount = stepCompletedLog.filter((e) => inWeek(e.timestamp)).length;

    const totalSessionMs = sessionsInWeek.reduce((sum, s) => {
      const start = new Date(s.startedAt).getTime();
      const end = new Date(s.endedAt).getTime();
      if (!Number.isFinite(start) || !Number.isFinite(end)) return sum;
      return sum + Math.max(0, end - start);
    }, 0);
    const sessionMinutes =
      sessionsCount > 0 ? Math.max(1, Math.round(totalSessionMs / 60000)) : 0;

    const hasActivity =
      duasMadeCount > 0 ||
      sessionsCount > 0 ||
      duasAddedCount > 0 ||
      duasAnsweredCount > 0 ||
      stepsCompletedCount > 0 ||
      reflectionsWrittenCount > 0;

    return {
      dateRange: formatDateRange(new Date(windowStart), new Date(todayStart)),
      duasMadeCount,
      sessionsCount,
      daysMade,
      daysMadeCount,
      topCategory,
      topName,
      duasAddedCount,
      duasAnsweredCount,
      stepsCompletedCount,
      reflectionsWrittenCount,
      sessionMinutes,
      hasActivity,
    };
  }, [duas, madeLog, sessionLog, reflectionLog, stepCompletedLog, dayOffset]);

  const cards = useMemo<WeekCard[]>(() => {
    if (!summary.hasActivity) return [];

    const list: WeekCard[] = [
      {
        id: "intro",
        palette: categoryPalette("Ummah"),
        content: (
          <>
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] opacity-80">
              {summary.dateRange}
            </p>
            <h1 className="mt-4 font-editorial text-4xl md:text-6xl font-semibold leading-[1.08] tracking-[-0.02em]">
              Your week with Darajaat
            </h1>
            <p className="mt-8 text-xs uppercase tracking-[0.1em] opacity-75">
              Tap or swipe to continue
            </p>
          </>
        ),
      },
    ];

    if (summary.duasMadeCount > 0 || summary.sessionsCount > 0) {
      list.push({
        id: "made-and-sessions",
        palette: categoryPalette("Rizq"),
        content: (
          <div className="space-y-8">
            <div>
              <p
                className="font-editorial text-6xl md:text-8xl font-semibold leading-none tabular-nums"
                data-testid="text-week-duas-made"
              >
                {summary.duasMadeCount}
              </p>
              <p className="mt-2 font-editorial text-2xl md:text-3xl font-medium">
                {summary.duasMadeCount === 1 ? "dua made" : "duas made"}
              </p>
            </div>
            <div className="pt-8 border-t border-current/20">
              <p
                className="font-editorial text-5xl md:text-7xl font-semibold leading-none tabular-nums"
                data-testid="text-week-sessions"
              >
                {summary.sessionsCount}
              </p>
              <p className="mt-2 font-editorial text-xl md:text-2xl font-medium">
                {summary.sessionsCount === 1 ? "session completed" : "sessions completed"}
              </p>
            </div>
          </div>
        ),
      });
    }

    if (summary.daysMadeCount > 0) {
      list.push({
        id: "days-made",
        palette: categoryPalette("Family"),
        content: (
          <div>
            <p
              className="font-editorial text-6xl md:text-8xl font-semibold leading-none tabular-nums"
              data-testid="text-week-days-count"
            >
              {summary.daysMadeCount}
              <span className="text-3xl md:text-5xl opacity-70"> / 7</span>
            </p>
            <p className="mt-3 font-editorial text-2xl md:text-3xl font-medium">
              {summary.daysMadeCount === 1 ? "day you made dua" : "days you made dua"}
            </p>
            <div
              className="mt-8 flex items-center gap-3"
              aria-label={`${summary.daysMadeCount} of 7 days`}
              data-testid="status-week-days-dots"
            >
              {summary.daysMade.map((made, i) => (
                <span
                  key={i}
                  className={cn(
                    "w-4 h-4 rounded-full transition-opacity",
                    made ? "bg-current" : "border-[1.5px] border-current opacity-35",
                  )}
                />
              ))}
            </div>
          </div>
        ),
      });
    }

    if (summary.topCategory) {
      list.push({
        id: "top-category",
        palette: categoryPalette(summary.topCategory.name),
        content: (
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] opacity-80">
              Category you asked in most
            </p>
            <p
              className="mt-4 font-editorial text-5xl md:text-7xl font-semibold leading-none tracking-[-0.02em]"
              data-testid="text-week-top-category"
            >
              {summary.topCategory.name}
            </p>
            <p className="mt-4 font-editorial text-xl md:text-2xl opacity-90">
              {summary.topCategory.count}{" "}
              {summary.topCategory.count === 1 ? "dua made" : "duas made"}
            </p>
          </div>
        ),
      });
    }

    if (summary.topName) {
      list.push({
        id: "top-name",
        palette: categoryPalette("Forgiveness"),
        content: (
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] opacity-80">
              Name of Allah you turned to most
            </p>
            <p
              className="mt-6 font-arabic text-6xl md:text-7xl"
              dir="rtl"
              data-testid="text-week-top-name-arabic"
            >
              {summary.topName.name.arabic}
            </p>
            <p className="mt-4 font-editorial text-2xl md:text-3xl font-medium">
              {summary.topName.name.transliteration}
            </p>
            <p
              className="mt-2 font-editorial italic text-lg md:text-xl opacity-85"
              data-testid="text-week-top-name-meaning"
            >
              {summary.topName.name.meaning}
            </p>
          </div>
        ),
      });
    }

    if (summary.duasAddedCount > 0 || summary.duasAnsweredCount > 0) {
      list.push({
        id: "added-answered",
        palette: categoryPalette("Health"),
        content: (
          <div className="space-y-8">
            <div>
              <p
                className="font-editorial text-6xl md:text-8xl font-semibold leading-none tabular-nums"
                data-testid="text-week-duas-added"
              >
                {summary.duasAddedCount}
              </p>
              <p className="mt-2 font-editorial text-2xl md:text-3xl font-medium">
                {summary.duasAddedCount === 1 ? "dua added" : "duas added"}
              </p>
            </div>
            <div className="pt-8 border-t border-current/20">
              <p
                className="font-editorial text-5xl md:text-7xl font-semibold leading-none tabular-nums"
                data-testid="text-week-duas-answered"
              >
                {summary.duasAnsweredCount}
              </p>
              <p className="mt-2 font-editorial text-xl md:text-2xl font-medium">
                {summary.duasAnsweredCount === 1 ? "dua answered" : "duas answered"}
              </p>
            </div>
          </div>
        ),
      });
    }

    if (
      summary.stepsCompletedCount > 0 ||
      summary.reflectionsWrittenCount > 0 ||
      summary.sessionMinutes > 0
    ) {
      list.push({
        id: "reflect-and-time",
        palette: categoryPalette("Myself"),
        content: (
          <div className="space-y-7">
            <div>
              <p
                className="font-editorial text-5xl md:text-7xl font-semibold leading-none tabular-nums"
                data-testid="text-week-steps-completed"
              >
                {summary.stepsCompletedCount}
              </p>
              <p className="mt-2 font-editorial text-xl md:text-2xl font-medium">
                {summary.stepsCompletedCount === 1 ? "step completed" : "steps completed"}
              </p>
            </div>
            <div className="pt-6 border-t border-current/20">
              <p
                className="font-editorial text-5xl md:text-7xl font-semibold leading-none tabular-nums"
                data-testid="text-week-reflections-written"
              >
                {summary.reflectionsWrittenCount}
              </p>
              <p className="mt-2 font-editorial text-xl md:text-2xl font-medium">
                {summary.reflectionsWrittenCount === 1
                  ? "reflection written"
                  : "reflections written"}
              </p>
            </div>
            <div className="pt-6 border-t border-current/20">
              <p
                className="font-editorial text-5xl md:text-7xl font-semibold leading-none tabular-nums"
                data-testid="text-week-session-minutes"
              >
                {summary.sessionMinutes}
              </p>
              <p className="mt-2 font-editorial text-xl md:text-2xl font-medium">
                {summary.sessionMinutes === 1 ? "minute in sessions" : "minutes in sessions"}
              </p>
            </div>
          </div>
        ),
      });
    }

    list.push({
      id: "closing",
      palette: categoryPalette("Akhirah"),
      content: (
        <div>
          <p className="font-editorial text-4xl md:text-6xl font-semibold leading-[1.12] tracking-[-0.02em]">
            May Allah accept it all.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <Link
              href="/barakah"
              onClick={(e) => e.stopPropagation()}
              className="min-h-[48px] inline-flex items-center justify-center rounded-[4px] bg-[#161616] text-white px-6 py-4 text-xs font-medium uppercase tracking-[0.1em] hover:bg-[#2C2C2C] transition-colors"
              data-testid="link-week-barakah"
            >
              Visit Barakah
            </Link>
            <Link
              href="/"
              onClick={(e) => e.stopPropagation()}
              className="min-h-[44px] inline-flex items-center text-sm underline underline-offset-4 hover:opacity-80"
              data-testid="link-week-board"
            >
              Board
            </Link>
          </div>
        </div>
      ),
    });

    return list;
  }, [summary]);

  const safeIdx = cards.length === 0 ? 0 : Math.min(idx, cards.length - 1);
  const currentCard = cards[safeIdx];

  const goNext = () => {
    setIdx((i) => Math.min(cards.length - 1, i + 1));
  };

  const goPrev = () => {
    setIdx((i) => Math.max(0, i - 1));
  };

  useEffect(() => {
    if (cards.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cards.length]);

  if (!summary.hasActivity || !currentCard) {
    return (
      <div className="fixed inset-0 flex flex-col bg-white text-[#161616] overflow-hidden">
        <div className="w-full h-[2px] bg-[#E5E5E5]" data-testid="status-week-progress" />
        <div className="flex items-center justify-between px-4 md:px-8 py-3">
          <Link
            href="/"
            className="min-w-[44px] min-h-[44px] -ml-2 inline-flex items-center justify-center text-[#161616] hover:text-[#6B6B6B] transition-colors"
            aria-label="Back to board"
            data-testid="link-exit-week"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </Link>
        </div>
        <div
          className="flex-1 flex items-center justify-center px-6 md:px-8"
          data-testid="status-empty-week"
        >
          <div className="max-w-md w-full py-8">
            <p className="font-editorial text-2xl md:text-3xl font-medium text-[#161616] leading-snug">
              A quiet week so far. Begin whenever you&apos;re ready.
            </p>
            <Link
              href="/session"
              className="mt-8 min-h-[48px] inline-flex items-center justify-center rounded-[4px] bg-[#161616] text-white px-6 py-4 text-xs font-medium uppercase tracking-[0.1em] hover:bg-[#2C2C2C] transition-colors"
              data-testid="link-week-begin-session"
            >
              Begin dua session
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 flex flex-col overflow-hidden transition-colors duration-300 select-none cursor-pointer"
      style={{
        backgroundColor: currentCard.palette.bg,
        color: currentCard.palette.text,
      }}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        if (x < rect.width * 0.25 && safeIdx > 0) {
          goPrev();
        } else if (safeIdx < cards.length - 1) {
          goNext();
        }
      }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const endX = e.changedTouches[0]?.clientX;
        if (typeof endX === "number") {
          const delta = endX - touchStartX.current;
          if (delta < -40) goNext();
          else if (delta > 40) goPrev();
        }
        touchStartX.current = null;
      }}
      data-testid="week-story"
    >
      {/* Segmented progress indicator at the top */}
      <div className="w-full h-[2px] flex gap-1" data-testid="status-week-progress">
        {cards.map((card, i) => (
          <div
            key={card.id}
            className={cn(
              "flex-1 h-full transition-opacity duration-300",
              i <= safeIdx ? "opacity-90" : "opacity-25",
            )}
            style={{ backgroundColor: currentCard.palette.text }}
          />
        ))}
      </div>

      {/* Minimal top bar */}
      <div className="flex items-center justify-between px-4 md:px-8 py-3">
        <Link
          href="/"
          onClick={(e) => e.stopPropagation()}
          className="min-w-[44px] min-h-[44px] -ml-2 inline-flex items-center justify-center hover:opacity-75 transition-opacity"
          aria-label="Exit week summary"
          data-testid="link-exit-week"
        >
          <X className="w-5 h-5" strokeWidth={1.75} />
        </Link>
        <span className="text-xs tabular-nums opacity-80" data-testid="text-week-counter">
          {safeIdx + 1} of {cards.length}
        </span>
      </div>

      {/* Full-screen card body */}
      <div className="flex-1 flex items-center justify-center px-6 md:px-10 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentCard.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-xl w-full py-8"
          >
            {currentCard.content}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
