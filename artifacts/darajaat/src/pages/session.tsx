import { useState } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { X, ArrowRight, Check } from "lucide-react";
import { actions, byPriority, categoryColor, useStore } from "@/lib/store";
import { getName } from "@/lib/names";

export default function Session() {
  const { duas } = useStore();
  // Freeze order at session start
  const [order] = useState(() => byPriority(duas).map((r) => r.dua.id));
  const [idx, setIdx] = useState(0);
  const [made, setMade] = useState<Set<string>>(new Set());
  const [pulse, setPulse] = useState(0);

  const current = duas.find((d) => d.id === order[idx]);
  const done = idx >= order.length;
  const name = current ? getName(current.allahNameId) : undefined;

  const next = () => setIdx((i) => i + 1);
  const makeIt = () => {
    if (!current) return;
    actions.markMade(current.id);
    setMade((s) => new Set(s).add(current.id));
    setPulse((p) => p + 1);
    setTimeout(next, 1100);
  };

  const color = current ? categoryColor(current.category) : "#c9a24a";

  return (
    <div className="fixed inset-0 flex flex-col bg-[hsl(158_50%_6%)] text-[hsl(42_45%_90%)] overflow-hidden">
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{ background: `radial-gradient(70% 50% at 50% 30%, ${color}33, transparent 70%)` }}
        transition={{ duration: 1.2 }}
      />

      <div className="relative flex items-center justify-between px-5 pt-5">
        <Link href="/" className="p-2 -ml-2 rounded-full hover:bg-white/5" aria-label="Exit session" data-testid="link-exit-session">
          <X className="w-5 h-5" />
        </Link>
        <div className="flex gap-1.5" data-testid="status-session-progress">
          {order.map((id, i) => (
            <span key={id} className="h-1 rounded-full transition-all duration-500" style={{ width: i === idx ? 22 : 8, background: made.has(id) ? "hsl(42 62% 58%)" : i < idx ? "hsl(42 20% 45%)" : "hsl(42 15% 25%)" }} />
          ))}
        </div>
        <span className="text-xs tabular-nums opacity-60 w-9 text-right">{Math.min(idx + 1, order.length)}/{order.length}</span>
      </div>

      <div className="relative flex-1 flex items-center justify-center px-6">
        <AnimatePresence mode="wait">
          {!done && current ? (
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -24, filter: "blur(6px)" }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl w-full text-center"
            >
              <p className="text-[11px] uppercase tracking-[0.3em]" style={{ color }}>{current.category}</p>
              {name && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 0.9 }} className="mt-6" data-testid="text-session-name">
                  <p className="font-arabic text-6xl md:text-7xl text-[hsl(42_62%_62%)] leading-tight" dir="rtl">{name.arabic}</p>
                  <p className="font-display text-2xl mt-2">{name.transliteration}</p>
                  <p className="font-display italic text-[hsl(42_20%_65%)]">{name.meaning}</p>
                </motion.div>
              )}
              <div className="gold-rule w-24 mx-auto my-8" />
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: name ? 0.9 : 0.2, duration: 1 }} className="font-display text-2xl md:text-4xl leading-snug" data-testid="text-session-dua">
                {current.text}
              </motion.p>
            </motion.div>
          ) : (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2 }} className="text-center max-w-md" data-testid="status-session-complete">
              <p className="font-arabic text-5xl text-[hsl(42_62%_62%)]" dir="rtl">آمِين</p>
              <h2 className="font-display text-4xl mt-4">Your hands are lowered.</h2>
              <p className="font-display italic text-lg text-[hsl(42_20%_68%)] mt-3">
                You raised {made.size} of {order.length} {order.length === 1 ? "dua" : "duas"} tonight. He heard every word, and the ones left unspoken too.
              </p>
              <Link href="/" className="inline-block mt-10 rounded-full border border-[hsl(42_62%_58%/0.5)] px-6 py-2.5 font-display text-lg hover:bg-[hsl(42_62%_58%/0.1)]" data-testid="link-return-board">
                Return to the board
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {pulse > 0 && (
            <motion.span
              key={pulse}
              initial={{ scale: 0.3, opacity: 0.6 }}
              animate={{ scale: 3, opacity: 0 }}
              transition={{ duration: 1.4, ease: "easeOut" }}
              className="absolute w-48 h-48 rounded-full border border-[hsl(42_62%_58%)] pointer-events-none"
            />
          )}
        </AnimatePresence>
      </div>

      {!done && current && (
        <div className="relative px-6 pb-8 pt-4 flex gap-3 max-w-xl mx-auto w-full">
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={makeIt}
            disabled={made.has(current.id)}
            data-testid="button-made-dua"
            className="flex-[2] flex items-center justify-center gap-2 rounded-full bg-[hsl(42_62%_58%)] text-[hsl(158_45%_9%)] py-4 font-display text-xl font-semibold disabled:opacity-90 transition"
          >
            <AnimatePresence mode="wait" initial={false}>
              {made.has(current.id) ? (
                <motion.span key="y" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2">
                  <Check className="w-5 h-5" /> Ameen
                </motion.span>
              ) : (
                <motion.span key="n" exit={{ opacity: 0, y: -6 }}>I made this dua</motion.span>
              )}
            </AnimatePresence>
          </motion.button>
          <button onClick={next} className="flex-1 flex items-center justify-center gap-2 rounded-full border border-[hsl(42_62%_58%/0.4)] py-4 font-display text-lg hover:bg-white/5" data-testid="button-next-dua">
            Next <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
