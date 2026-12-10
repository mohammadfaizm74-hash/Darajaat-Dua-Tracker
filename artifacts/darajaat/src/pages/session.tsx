import { useState } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { X, Check } from "lucide-react";
import { actions, byPriority, categoryPalette, useStore } from "@/lib/store";
import { getName } from "@/lib/names";

export default function Session() {
  const { duas } = useStore();
  // Freeze order at session start
  const [order] = useState(() => byPriority(duas).map((r) => r.dua.id));
  const [idx, setIdx] = useState(0);
  const [made, setMade] = useState<Set<string>>(new Set());

  const current = duas.find((d) => d.id === order[idx]);
  const done = idx >= order.length;
  const name = current ? getName(current.allahNameId) : undefined;
  const palette = current ? categoryPalette(current.category) : null;

  const next = () => setIdx((i) => i + 1);
  const makeIt = () => {
    if (!current) return;
    actions.markMade(current.id);
    setMade((s) => new Set(s).add(current.id));
    setTimeout(next, 900);
  };

  return (
    <div className="fixed inset-0 flex flex-col bg-white text-[#161616] overflow-hidden">
      <div className="flex items-center justify-between px-4 md:px-8 py-4 border-b border-[#E5E5E5]">
        <Link
          href="/"
          className="p-2 -ml-2 text-[#161616] hover:text-[#6B6B6B]"
          aria-label="Exit session"
          data-testid="link-exit-session"
        >
          <X className="w-5 h-5" strokeWidth={1.75} />
        </Link>
        <div className="flex gap-1" data-testid="status-session-progress">
          {order.map((id, i) => (
            <span
              key={id}
              className="h-1 rounded-[1px] transition-all duration-300"
              style={{
                width: i === idx ? 24 : 8,
                backgroundColor: made.has(id)
                  ? "#161616"
                  : i < idx
                    ? "#A3A3A3"
                    : "#E5E5E5",
              }}
            />
          ))}
        </div>
        <span className="text-xs tabular-nums text-[#6B6B6B] w-10 text-right">
          {Math.min(idx + 1, order.length)}/{order.length}
        </span>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 md:px-8 overflow-y-auto">
        <AnimatePresence mode="wait">
          {!done && current && palette ? (
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="max-w-xl w-full py-8"
            >
              <span
                className="inline-block rounded-[4px] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.1em]"
                style={{ backgroundColor: palette.bg, color: palette.text }}
              >
                {current.category}
              </span>

              {name && (
                <div className="mt-8" data-testid="text-session-name">
                  <p className="font-arabic text-5xl md:text-6xl text-[#161616] leading-tight" dir="rtl">
                    {name.arabic}
                  </p>
                  <p className="font-editorial text-2xl font-medium text-[#161616] mt-2">
                    {name.transliteration}
                  </p>
                  <p className="font-editorial italic text-base text-[#6B6B6B] mt-1">
                    {name.meaning}
                  </p>
                </div>
              )}

              <div className="h-px bg-[#E5E5E5] my-8" />

              <p
                className="font-editorial text-2xl md:text-4xl font-medium leading-[1.3] text-[#161616]"
                data-testid="text-session-dua"
              >
                {current.text}
              </p>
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
              <h2 className="font-editorial text-4xl font-semibold text-[#161616] mt-4">
                Your hands are lowered.
              </h2>
              <p className="font-editorial italic text-lg text-[#6B6B6B] mt-4 leading-relaxed">
                You raised {made.size} of {order.length} {order.length === 1 ? "dua" : "duas"} tonight. He heard every word, and the ones left unspoken too.
              </p>
              <Link
                href="/"
                className="inline-block mt-8 text-sm font-medium text-[#161616] underline underline-offset-4 hover:text-[#6B6B6B]"
                data-testid="link-return-board"
              >
                Return to the board
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {!done && current && (
        <div className="px-6 md:px-8 py-6 border-t border-[#E5E5E5] flex items-center gap-6 max-w-xl mx-auto w-full">
          <button
            onClick={makeIt}
            disabled={made.has(current.id)}
            data-testid="button-made-dua"
            className="flex-1 flex items-center justify-center gap-2 rounded-[4px] bg-[#161616] text-white py-4 px-6 text-xs font-medium uppercase tracking-[0.1em] hover:bg-[#2C2C2C] disabled:opacity-80 transition-colors"
          >
            {made.has(current.id) ? (
              <span className="flex items-center gap-2">
                <Check className="w-4 h-4" strokeWidth={1.75} /> Ameen
              </span>
            ) : (
              <span>I made this dua</span>
            )}
          </button>
          <button
            onClick={next}
            className="text-sm font-medium text-[#161616] underline underline-offset-4 hover:text-[#6B6B6B] px-2 py-2"
            data-testid="button-next-dua"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
