import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Moon, BookHeart } from "lucide-react";
import { byPriority, categoryColor, PRESET_CATEGORIES, tileSize, useStore } from "@/lib/store";
import { DuaTile } from "@/components/dua-tile";
import { DuaEditor } from "@/components/dua-editor";
import { DeviceFooter } from "@/components/device-footer";
import { cn } from "@/lib/utils";

export default function Home({ editor }: { editor?: "new" | string }) {
  const { duas, customCategories } = useStore();
  const [, navigate] = useLocation();
  const [filter, setFilter] = useState("All");

  const ranked = useMemo(() => byPriority(duas), [duas]);
  const visible = filter === "All" ? ranked : ranked.filter((r) => r.dua.category === filter);
  const answeredCount = duas.filter((d) => d.status === "answered").length;
  const cats = ["All", ...PRESET_CATEGORIES, ...customCategories];
  const editing = editor && editor !== "new" ? duas.find((d) => d.id === editor) : undefined;

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8">
      <header className="pt-10 md:pt-16 pb-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <p className="font-arabic text-[hsl(42_62%_58%)] text-2xl" dir="rtl">دَرَجَات</p>
          <h1 className="font-display text-5xl md:text-7xl font-medium text-[hsl(42_45%_90%)] leading-none tracking-tight">Darajaat</h1>
          <p className="font-display italic text-lg md:text-xl text-[hsl(42_20%_68%)] mt-2 max-w-md">
            {ranked.length === 0 ? "An empty page, waiting for your first ask." : `${ranked.length} ${ranked.length === 1 ? "dua" : "duas"} held before your Lord this Ramadan.`}
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 0.8 }} className="mt-6 flex flex-wrap gap-2.5">
          <Link href="/session" data-testid="link-session" className={cn("flex items-center gap-2 rounded-full bg-[hsl(42_62%_58%)] text-[hsl(158_45%_9%)] px-5 py-2.5 font-display text-lg font-semibold hover:bg-[hsl(42_65%_64%)] transition", ranked.length === 0 && "pointer-events-none opacity-40")}>
            <Moon className="w-4 h-4" /> Begin Dua session
          </Link>
          <Link href="/barakah" data-testid="link-barakah" className="flex items-center gap-2 rounded-full border border-[hsl(42_62%_58%/0.5)] text-[hsl(42_50%_80%)] px-5 py-2.5 font-display text-lg hover:bg-[hsl(42_62%_58%/0.1)] transition">
            <BookHeart className="w-4 h-4" /> Barakah list
            <span className="text-xs tabular-nums rounded-full bg-[hsl(42_62%_58%/0.18)] px-2 py-0.5">{answeredCount}</span>
          </Link>
        </motion.div>
      </header>

      <nav className="sticky top-0 z-20 -mx-4 px-4 md:mx-0 md:px-0 py-3 bg-[hsl(158_45%_9%/0.85)] backdrop-blur-md">
        <div className="flex gap-2 overflow-x-auto scrollbar-none">
          {cats.map((c) => {
            const active = filter === c;
            const col = c === "All" ? "hsl(42 62% 58%)" : categoryColor(c);
            return (
              <button
                key={c}
                onClick={() => setFilter(c)}
                data-testid={`button-filter-${c}`}
                className={cn("shrink-0 flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm transition-all", active ? "bg-[hsl(42_45%_90%)] text-[hsl(158_45%_10%)]" : "text-[hsl(42_25%_72%)] hover:bg-white/5")}
              >
                <span className="w-2 h-2 rounded-full" style={{ background: col }} />
                {c}
              </button>
            );
          })}
        </div>
      </nav>

      <main className="mt-4">
        {visible.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 px-6 rounded-[2rem] border border-dashed border-[hsl(42_62%_58%/0.3)]" data-testid="status-empty-board">
            <p className="font-arabic text-4xl text-[hsl(42_62%_58%)]" dir="rtl">ادْعُونِي أَسْتَجِبْ لَكُمْ</p>
            <p className="font-display italic text-xl text-[hsl(42_35%_80%)] mt-3">"Call upon Me; I will respond to you."</p>
            <p className="text-sm text-[hsl(42_15%_58%)] mt-1">Ghafir 40:60</p>
            <button onClick={() => navigate("/dua/new")} className="mt-8 rounded-full bg-[hsl(42_62%_58%)] text-[hsl(158_45%_9%)] px-6 py-2.5 font-display text-lg font-semibold" data-testid="button-empty-add">
              {filter === "All" ? "Write your first dua" : `Write a dua for ${filter}`}
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[8.5rem] md:auto-rows-[9.5rem] grid-flow-dense gap-3 md:gap-4">
            <AnimatePresence mode="popLayout">
              {visible.map((r, i) => (
                <DuaTile key={r.dua.id} dua={r.dua} size={tileSize(r.score)} index={i} onOpen={() => navigate(`/dua/${r.dua.id}/edit`)} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      <DeviceFooter />

      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.6, type: "spring", stiffness: 220, damping: 18 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => navigate("/dua/new")}
        aria-label="Add a dua"
        data-testid="button-add-dua"
        className="fixed z-30 bottom-6 right-5 md:right-10 w-16 h-16 rounded-full bg-[hsl(42_62%_58%)] text-[hsl(158_45%_9%)] grid place-items-center shadow-[0_12px_30px_-8px_hsl(42_62%_40%/0.7)] ring-4 ring-[hsl(158_45%_9%)]"
      >
        <Plus className="w-7 h-7" strokeWidth={2.2} />
      </motion.button>

      <AnimatePresence>
        {editor && (editor === "new" || editing) && (
          <DuaEditor key={editor} dua={editing} onClose={() => navigate("/")} />
        )}
      </AnimatePresence>
    </div>
  );
}
