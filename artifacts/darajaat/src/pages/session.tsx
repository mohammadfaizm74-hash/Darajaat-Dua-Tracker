import { useState } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { X, Check } from "lucide-react";
import { actions, byPriority, categoryColor, getAppNow, useStore } from "@/lib/store";
import { getName } from "@/lib/names";

export default function Session() {
  const { duas, dayOffset } = useStore();
  // Freeze priority order at session start (highest priority first)
  const [order] = useState(() => byPriority(duas, getAppNow(dayOffset)).map((r) => r.dua.id));
  const [idx, setIdx] = useState(0);
  const [made, setMade] = useState<Set<string>>(new Set());

  const current = duas.find((d) => d.id === order[idx]);
  const done = order.length === 0 || idx >= order.length;
  const name = current ? getName(current.allahNameId) : undefined;
  const accentColor = current ? categoryColor(current.category) : "#161616";

  const progress =
    order.length === 0 ? 100 : done ? 100 : Math.min(100, ((idx + 1) / order.length) * 100);

  const skip = () => setIdx((i) => i + 1);
  const makeIt = () => {
    if (!current || made.has(current.id)) return;
    actions.markMade(current.id);
    setMade((s) => new Set(s).add(current.id));
    setTimeout(() => setIdx((i) => i + 1), 700);
  };

  return (
    <div className="fixed inset-0 flex flex-col bg-white text-[#161616] overflow-hidden">
      {/* Thin progress line at the very top */}
      <div className="w-full h-[2px] bg-[#E5E5E5]" data-testid="status-session-progress">
        <div
          className="h-full bg-[#161616] transition-[width] duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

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
        {!done && order.length > 0 && (
          <span className="text-xs tabular-nums text-[#6B6B6B]" data-testid="text-session-counter">
            {idx + 1} of {order.length}
          </span>
        )}
      </div>

      {/* Main card or closing screen */}
      <div className="flex-1 flex items-center justify-center px-6 md:px-8 overflow-y-auto">
        <AnimatePresence mode="wait">
          {!done && current ? (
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
                  onClick={skip}
                  className="min-h-[44px] px-2 text-sm font-medium text-[#6B6B6B] underline underline-offset-4 hover:text-[#161616] transition-colors"
                  data-testid="button-next-dua"
                >
                  Skip
                </button>
              </div>
            </motion.div>
          ) : (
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
