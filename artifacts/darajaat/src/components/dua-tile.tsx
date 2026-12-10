import { motion } from "framer-motion";
import { CalendarClock } from "lucide-react";
import { categoryColor, daysUntil, relativeMade, type Dua, type TileSize } from "@/lib/store";
import { getName } from "@/lib/names";
import { cn } from "@/lib/utils";

const SPAN: Record<TileSize, string> = {
  S: "col-span-1 row-span-1",
  M: "col-span-1 row-span-2",
  L: "col-span-2 row-span-1 md:row-span-2",
  featured: "col-span-2 row-span-2 md:row-span-3",
};

const CLAMP: Record<TileSize, string> = {
  S: "line-clamp-2 text-[15px]",
  M: "line-clamp-5 text-base",
  L: "line-clamp-3 md:line-clamp-5 text-lg",
  featured: "line-clamp-5 md:line-clamp-7 text-xl md:text-2xl",
};

export function DuaTile({ dua, size, index, onOpen }: { dua: Dua; size: TileSize; index: number; onOpen: () => void }) {
  const color = categoryColor(dua.category);
  const name = getName(dua.allahNameId);
  const featured = size === "featured";
  const left = dua.deadline ? daysUntil(dua.deadline) : null;

  return (
    <motion.button
      layout
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.5, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      whileTap={{ scale: 0.98 }}
      onClick={onOpen}
      data-testid={`card-dua-${dua.id}`}
      className={cn(
        SPAN[size],
        "group relative text-left rounded-[1.6rem] overflow-hidden p-4 md:p-5 flex flex-col",
        "shadow-[0_10px_30px_-12px_rgba(0,0,0,0.5)] hover:-translate-y-0.5 transition-transform",
        featured ? "text-[hsl(42_45%_92%)]" : "parchment",
      )}
      style={featured ? { background: `linear-gradient(150deg, ${color}, hsl(158 45% 11%) 85%)` } : undefined}
    >
      {!featured && <span className="absolute left-0 top-0 bottom-0 w-1.5" style={{ background: color }} />}
      {featured && (
        <span className="absolute inset-2 rounded-[1.3rem] border border-[hsl(42_62%_58%/0.4)] pointer-events-none" />
      )}

      <div className="flex items-center justify-between gap-2 relative">
        <span
          className="text-[10px] uppercase tracking-[0.2em] font-medium"
          style={{ color: featured ? "hsl(42 62% 70%)" : color }}
        >
          {dua.category}
        </span>
        {dua.importance !== "normal" && (
          <span
            className={cn(
              "text-[10px] uppercase tracking-[0.15em] rounded-full px-2 py-0.5",
              dua.importance === "urgent"
                ? "bg-[hsl(42_62%_58%)] text-[hsl(158_45%_10%)]"
                : featured ? "border border-[hsl(42_62%_58%/0.6)]" : "border border-current opacity-60",
            )}
          >
            {dua.importance}
          </span>
        )}
      </div>

      {name && size !== "S" && (
        <div className={cn("relative mt-3", featured && "mt-5")}>
          <p className={cn("font-arabic leading-tight", featured ? "text-4xl md:text-5xl text-[hsl(42_62%_66%)]" : "text-2xl")} dir="rtl" style={!featured ? { color } : undefined}>
            {name.arabic}
          </p>
          <p className={cn("font-display italic opacity-75", featured ? "text-base" : "text-sm")}>
            Ya {name.transliteration.replace(/^(Al|Ar|As|An|Ash|At|Az|Ad)-/, "")}
          </p>
        </div>
      )}

      <p className={cn("relative font-display font-medium leading-snug mt-auto pt-3", CLAMP[size])} data-testid={`text-dua-${dua.id}`}>
        {dua.text}
      </p>

      {size !== "S" && (
        <div className="relative flex items-center gap-3 mt-3 text-[11px] opacity-65">
          <span>{relativeMade(dua)}</span>
          {left !== null && (
            <span className="flex items-center gap-1">
              <CalendarClock className="w-3 h-3" />
              {left < 0 ? "Past deadline" : left === 0 ? "Today" : `${left}d left`}
            </span>
          )}
        </div>
      )}
    </motion.button>
  );
}
