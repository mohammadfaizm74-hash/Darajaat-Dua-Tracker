import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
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
    <div className="max-w-5xl mx-auto px-4 md:px-8 bg-white min-h-dvh">
      <header className="pt-8 md:pt-12 pb-6">
        <div className="flex items-baseline gap-3">
          <h1 className="font-editorial text-[40px] md:text-[52px] font-semibold text-[#161616] leading-none tracking-[-0.02em]">
            Darajaat
          </h1>
          <span className="font-arabic text-xl md:text-2xl text-[#6B6B6B] leading-none" dir="rtl">
            درجات
          </span>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-6">
          <Link
            href="/session"
            data-testid="link-session"
            className={cn(
              "inline-flex items-center justify-center rounded-[4px] bg-[#161616] text-white px-4 py-3 text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#2C2C2C] transition-colors",
              ranked.length === 0 && "pointer-events-none opacity-40",
            )}
          >
            Begin Dua session
          </Link>
          <Link
            href="/barakah"
            data-testid="link-barakah"
            className="text-sm text-[#161616] underline underline-offset-4 hover:text-[#6B6B6B] transition-colors"
          >
            Barakah list ({answeredCount})
          </Link>
        </div>
      </header>

      <nav className="sticky top-0 z-20 -mx-4 px-4 md:mx-0 md:px-0 py-2 bg-white border-y border-[#E5E5E5]">
        <div className="flex gap-2 overflow-x-auto scrollbar-none">
          {cats.map((c) => {
            const active = filter === c;
            const col = c === "All" ? null : categoryColor(c);
            return (
              <button
                key={c}
                onClick={() => setFilter(c)}
                data-testid={`button-filter-${c}`}
                className={cn(
                  "shrink-0 flex items-center gap-2 rounded-[4px] px-3 py-2 text-[11px] font-medium uppercase tracking-[0.08em] transition-colors",
                  active
                    ? "bg-[#161616] text-white"
                    : "text-[#6B6B6B] hover:text-[#161616]",
                )}
              >
                {col && (
                  <span
                    className="w-2 h-2 rounded-[1px]"
                    style={{ backgroundColor: col }}
                  />
                )}
                {c}
              </button>
            );
          })}
        </div>
      </nav>

      <main className="mt-6">
        {visible.length === 0 ? (
          <div className="py-16 px-6 border border-[#E5E5E5] rounded-[4px]" data-testid="status-empty-board">
            <p className="font-arabic text-3xl text-[#161616]" dir="rtl">ادْعُونِي أَسْتَجِبْ لَكُمْ</p>
            <p className="font-editorial italic text-xl text-[#161616] mt-4">
              "Call upon Me; I will respond to you."
            </p>
            <p className="text-xs uppercase tracking-[0.08em] text-[#6B6B6B] mt-2">Ghafir 40:60</p>
            <button
              onClick={() => navigate("/dua/new")}
              className="mt-8 rounded-[4px] bg-[#161616] text-white px-6 py-3 text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#2C2C2C]"
              data-testid="button-empty-add"
            >
              {filter === "All" ? "Write your first dua" : `Write a dua for ${filter}`}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[10rem] md:auto-rows-[10.5rem] grid-flow-dense gap-2 md:gap-4">
            <AnimatePresence mode="popLayout">
              {visible.map((r, i) => (
                <DuaTile
                  key={r.dua.id}
                  dua={r.dua}
                  size={tileSize(r.score)}
                  index={i}
                  onOpen={() => navigate(`/dua/${r.dua.id}/edit`)}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      <DeviceFooter />

      <button
        onClick={() => navigate("/dua/new")}
        aria-label="Add a dua"
        data-testid="button-add-dua"
        className="fixed z-30 bottom-6 right-4 md:right-8 w-14 h-14 rounded-[4px] bg-[#161616] text-white grid place-items-center hover:bg-[#2C2C2C] transition-colors"
      >
        <Plus className="w-6 h-6" strokeWidth={1.75} />
      </button>

      <AnimatePresence>
        {editor && (editor === "new" || editing) && (
          <DuaEditor key={editor} dua={editing} onClose={() => navigate("/")} />
        )}
      </AnimatePresence>
    </div>
  );
}
