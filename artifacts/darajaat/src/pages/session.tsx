import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { X, Check } from "lucide-react";
import {
  actions,
  categoryColor,
  getAppNow,
  selectSessionDuas,
  useStore,
} from "@/lib/store";
import { getName } from "@/lib/names";
import { cn } from "@/lib/utils";

type SetupMode = "number" | "time";
type NumberOption = 3 | 5 | 10 | "all";
type TimeOption = 5 | 10 | 15;
type Stage = "setup" | "slides" | "done";

const NUMBER_OPTIONS: { value: NumberOption; label: string }[] = [
  { value: 3, label: "3" },
  { value: 5, label: "5" },
  { value: 10, label: "10" },
  { value: "all", label: "All" },
];

const TIME_OPTIONS: { value: TimeOption; label: string }[] = [
  { value: 5, label: "5 min" },
  { value: 10, label: "10 min" },
  { value: 15, label: "15 min" },
];

export default function Session() {
  const { duas, dayOffset } = useStore();
  const [stage, setStage] = useState<Stage>("setup");
  const [mode, setMode] = useState<SetupMode>("number");
  const [numberOption, setNumberOption] = useState<NumberOption>(5);
  const [timeOption, setTimeOption] = useState<TimeOption>(10);

  const [order, setOrder] = useState<string[]>([]);
  const [slideIndex, setSlideIndex] = useState(0);
  const [startedAt, setStartedAt] = useState("");
  const [made, setMade] = useState<Set<string>>(new Set());
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const activeDuas = duas.filter((d) => d.status === "active");
  const requestedCount =
    mode === "number"
      ? numberOption === "all"
        ? activeDuas.length
        : numberOption
      : Math.max(0, timeOption - 2);
  const effectiveCount = Math.min(requestedCount, activeDuas.length);

  const totalSlides = order.length + 4;
  const isIntro = stage === "slides" && slideIndex < 3;
  const isDuaSlide =
    stage === "slides" && slideIndex >= 3 && slideIndex < 3 + order.length;
  const isClosingSlide = stage === "slides" && slideIndex === 3 + order.length;
  const duaIdx = slideIndex - 3;

  const current = isDuaSlide ? duas.find((d) => d.id === order[duaIdx]) : undefined;
  const name = current ? getName(current.allahNameId) : undefined;
  const accentColor = current ? categoryColor(current.category) : "#161616";

  const startSession = () => {
    if (activeDuas.length === 0) return;
    const now = getAppNow(dayOffset);
    const picked = selectSessionDuas(duas, effectiveCount, now);
    setOrder(picked.map((d) => d.id));
    setStartedAt(new Date(now).toISOString());
    setMade(new Set());
    setSlideIndex(0);
    setStage("slides");
  };

  const goNext = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setSlideIndex((i) => Math.min(order.length + 3, i + 1));
  };

  const skipIntro = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setSlideIndex(3);
  };

  const makeIt = () => {
    if (!current || made.has(current.id)) return;
    actions.markMade(current.id);
    setMade((s) => new Set(s).add(current.id));
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setSlideIndex((i) => i + 1);
    }, 700);
  };

  const finishSession = () => {
    actions.logSession(startedAt || new Date(getAppNow(dayOffset)).toISOString(), order.length);
    setStage("done");
  };

  return (
    <div className="fixed inset-0 flex flex-col bg-white text-[#161616] overflow-hidden">
      {/* Segmented progress line at the very top */}
      {stage === "setup" ? (
        <div className="w-full h-[2px] bg-[#E5E5E5]" data-testid="status-session-progress" />
      ) : (
        <div
          className="w-full h-[2px] flex gap-1 bg-white"
          data-testid="status-session-progress"
        >
          {Array.from({ length: totalSlides }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "flex-1 h-full transition-colors duration-300",
                stage === "done" || i <= slideIndex ? "bg-[#161616]" : "bg-[#E5E5E5]",
              )}
            />
          ))}
        </div>
      )}

      {/* Minimal top bar */}
      <div className="flex items-center justify-between px-4 md:px-8 py-3">
        <Link
          href="/"
          className="min-w-[44px] min-h-[44px] -ml-2 inline-flex items-center justify-center text-[#161616] hover:text-[#6B6B6B] transition-colors"
          aria-label="Exit session"
          data-testid="link-exit-session"
        >
          <X className="w-5 h-5" strokeWidth={1.75} />
        </Link>
        {isDuaSlide && order.length > 0 && (
          <span className="text-xs tabular-nums text-[#6B6B6B]" data-testid="text-session-counter">
            {duaIdx + 1} of {order.length}
          </span>
        )}
      </div>

      {/* Main card or setup / closing screen */}
      <div className="flex-1 flex items-center justify-center px-6 md:px-8 overflow-y-auto">
        <AnimatePresence mode="wait">
          {stage === "setup" && (
            <motion.div
              key="setup"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl w-full py-8"
              data-testid="session-setup"
            >
              <p className="font-arabic text-4xl md:text-5xl text-[#161616]" dir="rtl">
                بِسْمِ اللَّهِ
              </p>
              <h1 className="font-editorial text-3xl md:text-4xl font-semibold text-[#161616] mt-4">
                Begin dua session
              </h1>

              {activeDuas.length === 0 ? (
                <>
                  <p className="font-editorial italic text-lg text-[#6B6B6B] mt-4 leading-relaxed">
                    Your board has no active duas yet.
                  </p>
                  <Link
                    href="/"
                    className="inline-flex items-center justify-center mt-8 min-h-[48px] rounded-[4px] bg-[#161616] text-white px-6 py-4 text-xs font-medium uppercase tracking-[0.1em] hover:bg-[#2C2C2C] transition-colors"
                    data-testid="link-return-board"
                  >
                    Return to the board
                  </Link>
                </>
              ) : (
                <>
                  <div className="mt-8 pt-6 border-t border-[#E5E5E5] flex items-center gap-6">
                    <button
                      type="button"
                      aria-pressed={mode === "number"}
                      onClick={() => setMode("number")}
                      data-testid="button-mode-number"
                      className={cn(
                        "min-h-[44px] inline-flex items-center text-xs font-medium uppercase tracking-[0.08em] transition-colors",
                        mode === "number"
                          ? "text-[#161616] underline underline-offset-4 decoration-2"
                          : "text-[#6B6B6B] hover:text-[#161616]",
                      )}
                    >
                      By number
                    </button>
                    <button
                      type="button"
                      aria-pressed={mode === "time"}
                      onClick={() => setMode("time")}
                      data-testid="button-mode-time"
                      className={cn(
                        "min-h-[44px] inline-flex items-center text-xs font-medium uppercase tracking-[0.08em] transition-colors",
                        mode === "time"
                          ? "text-[#161616] underline underline-offset-4 decoration-2"
                          : "text-[#6B6B6B] hover:text-[#161616]",
                      )}
                    >
                      By time
                    </button>
                  </div>

                  {mode === "number" ? (
                    <div className="mt-4 flex flex-wrap items-center gap-6">
                      {NUMBER_OPTIONS.map((opt) => {
                        const active = numberOption === opt.value;
                        return (
                          <button
                            key={String(opt.value)}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setNumberOption(opt.value)}
                            data-testid={`button-count-${opt.value}`}
                            className={cn(
                              "min-h-[44px] inline-flex items-center font-editorial text-2xl transition-colors",
                              active
                                ? "font-semibold text-[#161616] underline underline-offset-4 decoration-2"
                                : "text-[#6B6B6B] hover:text-[#161616]",
                            )}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-4 flex flex-wrap items-center gap-6">
                      {TIME_OPTIONS.map((opt) => {
                        const active = timeOption === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setTimeOption(opt.value)}
                            data-testid={`button-time-${opt.value}`}
                            className={cn(
                              "min-h-[44px] inline-flex items-center font-editorial text-2xl transition-colors",
                              active
                                ? "font-semibold text-[#161616] underline underline-offset-4 decoration-2"
                                : "text-[#6B6B6B] hover:text-[#161616]",
                            )}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <p className="mt-4 text-sm text-[#6B6B6B]" data-testid="text-session-estimate">
                    {mode === "time"
                      ? `About ${effectiveCount} ${effectiveCount === 1 ? "dua" : "duas"}`
                      : `${effectiveCount} ${effectiveCount === 1 ? "dua" : "duas"}`}
                  </p>

                  <div className="mt-10">
                    <button
                      type="button"
                      onClick={startSession}
                      className="min-h-[48px] rounded-[4px] bg-[#161616] text-white px-6 py-4 text-xs font-medium uppercase tracking-[0.1em] hover:bg-[#2C2C2C] transition-colors"
                      data-testid="button-start-session"
                    >
                      Continue
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {stage === "slides" && slideIndex === 0 && (
            <motion.div
              key="slide-bismillah"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl w-full py-8"
            >
              <p className="font-arabic text-5xl md:text-6xl text-[#161616]" dir="rtl">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
              <p className="font-editorial text-xl md:text-2xl font-medium text-[#161616] mt-6 pt-6 border-t border-[#E5E5E5]">
                Bismillahir-Rahmanir-Rahim
              </p>
              <p className="font-editorial italic text-base text-[#6B6B6B] mt-2">
                In the name of Allah, the Most Gracious, the Most Merciful.
              </p>

              <div className="mt-10 flex items-center gap-6">
                <button
                  type="button"
                  onClick={goNext}
                  className="min-h-[48px] rounded-[4px] bg-[#161616] text-white px-6 py-4 text-xs font-medium uppercase tracking-[0.1em] hover:bg-[#2C2C2C] transition-colors"
                  data-testid="button-session-continue"
                >
                  Continue
                </button>
                <button
                  type="button"
                  onClick={skipIntro}
                  className="min-h-[44px] px-2 text-xs text-[#6B6B6B] underline underline-offset-4 hover:text-[#161616] transition-colors"
                  data-testid="button-skip-intro"
                >
                  Skip intro
                </button>
              </div>
            </motion.div>
          )}

          {stage === "slides" && slideIndex === 1 && (
            <motion.div
              key="slide-praise"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl w-full py-8"
            >
              <p className="font-arabic text-5xl md:text-6xl text-[#161616]" dir="rtl">
                الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ
              </p>
              <p className="font-editorial text-2xl md:text-3xl font-medium leading-[1.35] text-[#161616] mt-8 pt-8 border-t border-[#E5E5E5]">
                Begin by praising Allah. Say Alhamdulillah, or praise Him in your own words.
              </p>

              <div className="mt-10 flex items-center gap-6">
                <button
                  type="button"
                  onClick={goNext}
                  className="min-h-[48px] rounded-[4px] bg-[#161616] text-white px-6 py-4 text-xs font-medium uppercase tracking-[0.1em] hover:bg-[#2C2C2C] transition-colors"
                  data-testid="button-session-continue"
                >
                  Continue
                </button>
                <button
                  type="button"
                  onClick={skipIntro}
                  className="min-h-[44px] px-2 text-xs text-[#6B6B6B] underline underline-offset-4 hover:text-[#161616] transition-colors"
                  data-testid="button-skip-intro"
                >
                  Skip intro
                </button>
              </div>
            </motion.div>
          )}

          {stage === "slides" && slideIndex === 2 && (
            <motion.div
              key="slide-salawat"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl w-full py-8"
            >
              <p className="font-arabic text-5xl md:text-6xl text-[#161616]" dir="rtl">
                اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ
              </p>
              <p className="font-editorial text-2xl md:text-3xl font-medium leading-[1.35] text-[#161616] mt-8 pt-8 border-t border-[#E5E5E5]">
                Send salawat upon the Prophet ﷺ.
              </p>

              <div className="mt-10 flex items-center gap-6">
                <button
                  type="button"
                  onClick={goNext}
                  className="min-h-[48px] rounded-[4px] bg-[#161616] text-white px-6 py-4 text-xs font-medium uppercase tracking-[0.1em] hover:bg-[#2C2C2C] transition-colors"
                  data-testid="button-session-continue"
                >
                  Continue
                </button>
                <button
                  type="button"
                  onClick={skipIntro}
                  className="min-h-[44px] px-2 text-xs text-[#6B6B6B] underline underline-offset-4 hover:text-[#161616] transition-colors"
                  data-testid="button-skip-intro"
                >
                  Skip intro
                </button>
              </div>
            </motion.div>
          )}

          {isDuaSlide && current && (
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl w-full py-8"
            >
              {/* Thin category colour accent bar */}
              <div
                className="w-12 h-[3px] rounded-[1px]"
                style={{ backgroundColor: accentColor }}
                aria-hidden="true"
              />

              {name && (
                <div className="mt-6" data-testid="text-session-name">
                  <p className="font-arabic text-5xl md:text-6xl text-[#161616]" dir="rtl">
                    {name.arabic}
                  </p>
                  <p className="font-editorial text-xl md:text-2xl font-medium text-[#161616] mt-2">
                    {name.transliteration}
                  </p>
                  <p className="font-editorial italic text-base text-[#6B6B6B] mt-1">
                    {name.meaning}
                  </p>
                </div>
              )}

              <p
                className={`font-editorial text-2xl md:text-4xl font-medium leading-[1.32] text-[#161616] ${
                  name ? "mt-8 pt-8 border-t border-[#E5E5E5]" : "mt-8"
                }`}
                data-testid="text-session-dua"
              >
                {current.text}
              </p>

              <div className="mt-10 flex items-center gap-6">
                <button
                  type="button"
                  onClick={makeIt}
                  disabled={made.has(current.id)}
                  data-testid="button-made-dua"
                  className="min-h-[48px] rounded-[4px] bg-[#161616] text-white px-6 py-4 text-xs font-medium uppercase tracking-[0.1em] hover:bg-[#2C2C2C] disabled:opacity-80 transition-colors inline-flex items-center justify-center gap-2"
                >
                  {made.has(current.id) ? (
                    <>
                      <Check className="w-4 h-4" strokeWidth={1.75} /> Ameen
                    </>
                  ) : (
                    "I made this dua"
                  )}
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="min-h-[44px] px-2 text-sm font-medium text-[#6B6B6B] underline underline-offset-4 hover:text-[#161616] transition-colors"
                  data-testid="button-next-dua"
                >
                  Next
                </button>
              </div>
            </motion.div>
          )}

          {isClosingSlide && (
            <motion.div
              key="slide-closing"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl w-full py-8"
            >
              <p className="font-arabic text-5xl md:text-6xl text-[#161616]" dir="rtl">
                اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ
              </p>
              <p className="font-editorial text-2xl md:text-3xl font-medium leading-[1.35] text-[#161616] mt-8 pt-8 border-t border-[#E5E5E5]">
                Close with salawat upon the Prophet ﷺ, then say Ameen.
              </p>

              <div className="mt-10">
                <button
                  type="button"
                  onClick={finishSession}
                  className="min-h-[48px] rounded-[4px] bg-[#161616] text-white px-6 py-4 text-xs font-medium uppercase tracking-[0.1em] hover:bg-[#2C2C2C] transition-colors"
                  data-testid="button-finish-session"
                >
                  Ameen
                </button>
              </div>
            </motion.div>
          )}

          {stage === "done" && (
            <motion.div
              key="done"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
              className="max-w-md w-full py-8"
              data-testid="status-session-complete"
            >
              <p className="font-arabic text-5xl text-[#161616]" dir="rtl">آمِين</p>
              <h2 className="font-editorial text-3xl md:text-4xl font-semibold text-[#161616] mt-4">
                Your session is complete.
              </h2>
              <p className="font-editorial italic text-lg text-[#6B6B6B] mt-4 leading-relaxed">
                {made.size === 0
                  ? `You stepped through ${order.length} ${order.length === 1 ? "dua" : "duas"}.`
                  : `You made ${made.size} of ${order.length} ${order.length === 1 ? "dua" : "duas"}. May Allah accept every word.`}
              </p>
              <Link
                href="/"
                className="inline-flex items-center justify-center mt-8 rounded-[4px] bg-[#161616] text-white px-6 py-4 text-xs font-medium uppercase tracking-[0.1em] hover:bg-[#2C2C2C] transition-colors"
                data-testid="link-return-board"
              >
                Return to the board
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
