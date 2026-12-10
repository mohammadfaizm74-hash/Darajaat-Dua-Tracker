import { motion } from "framer-motion";
import { categoryPalette, daysUntil, relativeMade, type Dua, type TileSize } from "@/lib/store";
import { getName } from "@/lib/names";
import { cn } from "@/lib/utils";

const SPAN: Record<TileSize, string> = {
  S: "col-span-1 row-span-1",
  M: "col-span-1 row-span-2",
  L: "col-span-2 row-span-1 md:row-span-2",
  featured: "col-span-2 row-span-2 md:row-span-3",
};

const CLAMP: Record<TileSize, string> = {
  S: "line-clamp-3 text-[15px] leading-[1.35]",
  M: "line-clamp-5 text-[17px] leading-[1.35]",
  L: "line-clamp-3 md:line-clamp-5 text-[19px] leading-[1.35]",
  featured: "line-clamp-4 md:line-clamp-6 text-[20px] md:text-[26px] leading-[1.3]",
};

export function DuaTile({ dua, size, index, onOpen }: { dua: Dua; size: TileSize; index: number; onOpen: () => void }) {
  const palette = categoryPalette(dua.category);
  const name = getName(dua.allahNameId);
  const featured = size === "featured";
  const left = dua.deadline ? daysUntil(dua.deadline) : null;

  return (
    <motion.button
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, delay: index * 0.03 }}
      onClick={onOpen}
      data-testid={`card-dua-${dua.id}`}
      className={cn(
        SPAN[size],
        "text-left rounded-[4px] overflow-hidden flex flex-col cursor-pointer transition-opacity hover:opacity-95 active:opacity-90",
        featured || size === "L" ? "p-6" : "p-4",
      )}
      style={{ backgroundColor: palette.bg, color: palette.text }}
    >
      <div className="flex items-baseline justify-between gap-2 w-full">
        <span className="text-[11px] font-medium uppercase tracking-[0.1em] opacity-90">
          {dua.category}
        </span>
        {size === "S" && name ? (
          <span className="font-arabic text-base leading-none opacity-95" dir="rtl">
            {name.arabic}
          </span>
        ) : dua.importance !== "normal" ? (
          <span className="text-[10px] font-semibold uppercase tracking-[0.1em] opacity-90">
            {dua.importance}
          </span>
        ) : null}
      </div>

      {name && size !== "S" && (
        <div className="mt-4">
          <p
            className={cn(
              "font-arabic leading-tight",
              featured ? "text-4xl md:text-5xl" : "text-2xl",
            )}
            dir="rtl"
          >
            {name.arabic}
          </p>
          <p className={cn("font-editorial italic opacity-85 mt-1", featured ? "text-base" : "text-sm")}>
            Ya {name.transliteration.replace(/^(Al|Ar|As|An|Ash|At|Az|Ad)-/, "")}
          </p>
        </div>
      )}

      <p
        className={cn("font-editorial font-medium mt-auto pt-4", CLAMP[size])}
        data-testid={`text-dua-${dua.id}`}
      >
        {dua.text}
      </p>

      {size !== "S" && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-4 text-[11px] tracking-[0.02em] opacity-85">
          <span>{relativeMade(dua)}</span>
          {left !== null && (
            <span>
              {left < 0 ? "Past deadline" : left === 0 ? "Due today" : `${left}d left`}
            </span>
          )}
        </div>
      )}
    </motion.button>
  );
}
