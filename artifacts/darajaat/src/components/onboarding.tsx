import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { categoryPalette } from "@/lib/store";
import { cn } from "@/lib/utils";

const TOTAL_SLIDES = 4;
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [idx, setIdx] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const rizq = categoryPalette("Rizq");
  const family = categoryPalette("Family");
  const ummah = categoryPalette("Ummah");
  const akhirah = categoryPalette("Akhirah");

  const goNext = () => {
    if (idx >= TOTAL_SLIDES - 1) {
      onComplete();
      return;
    }
    setIdx((i) => Math.min(TOTAL_SLIDES - 1, i + 1));
  };

  const goPrev = () => {
    setIdx((i) => Math.max(0, i - 1));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setIdx((i) => Math.min(TOTAL_SLIDES - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "Escape") {
        e.preventDefault();
        onComplete();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onComplete]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-white text-[#161616] overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Darajaat"
      data-testid="onboarding-slideshow"
      onTouchStart={(e) => {
        const t = e.touches[0];
        if (!t) return;
        touchStart.current = { x: t.clientX, y: t.clientY };
      }}
      onTouchEnd={(e) => {
        const start = touchStart.current;
        touchStart.current = null;
        if (!start) return;
        const t = e.changedTouches[0];
        if (!t) return;
        const dx = t.clientX - start.x;
        const dy = t.clientY - start.y;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0 && idx < TOTAL_SLIDES - 1) {
            setIdx((i) => Math.min(TOTAL_SLIDES - 1, i + 1));
          } else if (dx > 0 && idx > 0) {
            goPrev();
          }
        }
      }}
    >
      {/* Segmented progress bar at the very top (matches Dua Session, with 44px tap targets) */}
      <nav aria-label="Onboarding progress" className="w-full flex gap-1 bg-white">
        {Array.from({ length: TOTAL_SLIDES }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIdx(i)}
            aria-label={`Slide ${i + 1} of ${TOTAL_SLIDES}`}
            aria-current={i === idx ? "step" : undefined}
            data-testid={`button-onboarding-segment-${i}`}
            className="flex-1 min-h-[44px] flex items-start pt-0 pb-[42px] cursor-pointer focus-visible:outline-offset-[-2px]"
          >
            <span
              className={cn(
                "block w-full h-[2px] transition-colors duration-300",
                i <= idx ? "bg-[#161616]" : "bg-[#E5E5E5]",
              )}
            />
          </button>
        ))}
      </nav>

      {/* Top right Skip link */}
      <div className="-mt-6 relative z-10 flex items-center justify-end px-4 md:px-8">
        <button
          type="button"
          onClick={onComplete}
          className="min-w-[44px] min-h-[44px] px-2 inline-flex items-center justify-center text-xs text-[#6B6B6B] underline underline-offset-4 hover:text-[#161616] transition-colors"
          data-testid="button-onboarding-skip"
        >
          Skip
        </button>
      </div>

      {/* Main slide body */}
      <div className="flex-1 flex items-center justify-center px-6 md:px-10 overflow-hidden">
        <div className="max-w-md w-full">
          <AnimatePresence mode="wait">
            {idx === 0 && (
              <motion.div
                key="onboarding-slide-1"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: EASE }}
                data-testid="onboarding-slide-0"
              >
                <div className="flex items-baseline gap-3 flex-wrap">
                  <h1 className="font-editorial text-4xl md:text-5xl font-semibold tracking-[-0.02em] leading-[1.08] text-[#161616]">
                    Darajaat
                  </h1>
                  <span className="font-arabic text-3xl md:text-4xl text-[#161616]" dir="rtl">
                    درجات
                  </span>
                </div>
                <p className="mt-4 font-editorial text-xl md:text-2xl leading-[1.4] text-[#6B6B6B]">
                  A quiet notebook for your duas.
                </p>
              </motion.div>
            )}

            {idx === 1 && (
              <motion.div
                key="onboarding-slide-2"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: EASE }}
                data-testid="onboarding-slide-1"
              >
                <h1 className="font-editorial text-3xl md:text-4xl font-semibold tracking-[-0.02em] leading-[1.12] text-[#161616]">
                  Write your duas down
                </h1>
                <p className="mt-3 font-editorial text-lg md:text-xl leading-[1.4] text-[#6B6B6B]">
                  Ask for yourself, your family and the Ummah, and pair each dua with one of
                  Allah&apos;s 99 Names.
                </p>

                <div
                  className="mt-6 rounded-[4px] p-5 flex flex-col justify-between gap-4"
                  style={{ backgroundColor: rizq.bg, color: rizq.text }}
                  aria-hidden="true"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[11px] font-medium uppercase tracking-[0.1em] pt-1">
                      Rizq
                    </span>
                    <span className="font-arabic text-2xl shrink-0" dir="rtl">
                      يَا رَزَّاقُ
                    </span>
                  </div>
                  <p className="font-editorial text-[19px] font-medium leading-[1.35]">
                    Open a door of halal rizq for me, and put barakah in whatever You give.
                  </p>
                </div>
              </motion.div>
            )}

            {idx === 2 && (
              <motion.div
                key="onboarding-slide-3"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: EASE }}
                data-testid="onboarding-slide-2"
              >
                <h1 className="font-editorial text-3xl md:text-4xl font-semibold tracking-[-0.02em] leading-[1.12] text-[#161616]">
                  Nothing gets buried
                </h1>
                <p className="mt-3 font-editorial text-lg md:text-xl leading-[1.4] text-[#6B6B6B]">
                  The longer a dua waits, the bigger its tile grows. Mark a dua Big if it matters
                  most.
                </p>

                <div className="mt-5 grid grid-cols-2 gap-2.5" aria-hidden="true">
                  {/* Small tile */}
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.35,
                      delay: prefersReducedMotion ? 0 : 0.1,
                      ease: EASE,
                    }}
                    className="col-span-1 rounded-[4px] p-3.5 h-[68px] flex flex-col justify-between origin-top-left"
                    style={{ backgroundColor: family.bg, color: family.text }}
                  >
                    <span className="text-[10px] font-medium uppercase tracking-[0.1em]">
                      Family
                    </span>
                    <p className="font-editorial text-[14px] font-medium leading-[1.25] truncate">
                      Warmth between us
                    </p>
                  </motion.div>

                  {/* Medium tile */}
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, width: "48%" }}
                    animate={{ opacity: 1, width: "100%" }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.4,
                      delay: prefersReducedMotion ? 0 : 0.3,
                      ease: EASE,
                    }}
                    className="col-span-2 rounded-[4px] p-3.5 h-[68px] flex flex-col justify-between overflow-hidden"
                    style={{ backgroundColor: ummah.bg, color: ummah.text }}
                  >
                    <span className="text-[10px] font-medium uppercase tracking-[0.1em]">
                      Ummah
                    </span>
                    <p className="font-editorial text-[16px] font-medium leading-[1.3] truncate">
                      Feed the hungry and shelter the displaced.
                    </p>
                  </motion.div>

                  {/* Large tile */}
                  <motion.div
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, width: "48%", height: 64 }
                    }
                    animate={{ opacity: 1, width: "100%", height: 92 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.45,
                      delay: prefersReducedMotion ? 0 : 0.52,
                      ease: EASE,
                    }}
                    className="col-span-2 rounded-[4px] p-4 flex flex-col justify-between overflow-hidden"
                    style={{ backgroundColor: akhirah.bg, color: akhirah.text }}
                  >
                    <span className="text-[10px] font-medium uppercase tracking-[0.1em]">
                      Akhirah
                    </span>
                    <p className="font-editorial text-[18px] font-medium leading-[1.3] line-clamp-2">
                      Let me reach Laylatul Qadr with a soft heart.
                    </p>
                  </motion.div>
                </div>
              </motion.div>
            )}

            {idx === 3 && (
              <motion.div
                key="onboarding-slide-4"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: EASE }}
                data-testid="onboarding-slide-3"
              >
                <h1 className="font-editorial text-3xl md:text-4xl font-semibold tracking-[-0.02em] leading-[1.12] text-[#161616]">
                  Ask, act, reflect, give thanks
                </h1>
                <p className="mt-4 font-editorial text-lg md:text-xl leading-[1.4] text-[#6B6B6B]">
                  Make duas in a guided session, note one step you&apos;ll take, and move answered
                  duas to Barakah.
                </p>
                <p className="mt-6 text-xs text-[#6B6B6B]">Your duas stay on this device.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom solid black button */}
      <div className="px-6 md:px-10 pt-2 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="max-w-md mx-auto">
          <button
            type="button"
            onClick={goNext}
            className="w-full min-h-[48px] rounded-[4px] bg-[#161616] text-white px-6 py-4 text-xs font-medium uppercase tracking-[0.1em] hover:bg-[#2C2C2C] transition-colors"
            data-testid={idx === TOTAL_SLIDES - 1 ? "button-onboarding-begin" : "button-onboarding-continue"}
          >
            {idx === TOTAL_SLIDES - 1 ? "Begin" : "Continue"}
          </button>
        </div>
      </div>
    </div>
  );
}
