import { motion } from "framer-motion";
import { categoryPalette, daysUntil, relativeMade, type Dua, type TileSize } from "@/lib/store";
import { getName } from "@/lib/names";
import { cn } from "@/lib/utils";

const SPAN: Record<TileSize, string> = {
  S: "col-span-1 row-span-1",
  M: "col-span-2 row-span-1",
  L: "col-span-2 row-span-2",
  featured: "col-span-full row-span-2",
};

const TEXT_SCALE: Record<TileSize, string> = {
  S: "line-clamp-2 text-[15px] leading-[1.35]",
  M: "line-clamp-2 text-[18px] leading-[1.35]",
  L: "line-clamp-4 text-[21px] leading-[1.32]",
  featured: "line-clamp-4 md:line-clamp-5 text-[23px] md:text-[28px] leading-[1.28]",
};

function formatDeadline(left: number): string {
  if (left < 0) return "Overdue";
  if (left === 0) return "Due today";
  if (left === 1) return "1 day left";
  return `${left} days left`;
}

export function DuaTile({
  dua,
  size,
  now,
  onOpen,
  onMarkAnswered,
}: {
  dua: Dua;
  size: TileSize;
  now: number;
  onOpen: () => void;
  onMarkAnswered: () => void;
}) {
  const palette = categoryPalette(dua.category);
  const name = getName(dua.allahNameId);
  const featured = size === "featured";
  const left = dua.deadline ? daysUntil(dua.deadline, now) : null;
  const madeNote = relativeMade(dua, now);
  const deadlineNote = left !== null ? formatDeadline(left) : null;

  const metaParts = [deadlineNote, madeNote].filter(Boolean) as string[];
  const compactMeta = deadlineNote ?? madeNote;

  return (
    <motion.div
      layout
      transition={{ layout: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } }}
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      data-testid={`card-dua-${dua.id}`}
      className={cn(
        SPAN[size],
        "text-left rounded-[4px] overflow-hidden flex flex-col justify-between cursor-pointer transition-[background-color,opacity] duration-200 hover:opacity-95",
        featured || size === "L" ? "p-6" : "p-4",
      )}
      style={{ backgroundColor: palette.bg, color: palette.text }}
    >
      <motion.div layout="position" className="flex items-start justify-between gap-2 w-full">
        <span className="text-[11px] font-medium uppercase tracking-[0.1em] pt-1">
          {dua.category}
        </span>
        {name && (
          <span
            className={cn(
              "font-arabic shrink-0",
              featured ? "text-2xl md:text-3xl" : size === "L" ? "text-2xl" : size === "M" ? "text-xl" : "text-base",
            )}
            dir="rtl"
          >
            {name.arabic}
          </span>
        )}
      </motion.div>

      <motion.p
        layout="position"
        className={cn("font-editorial font-medium my-auto", TEXT_SCALE[size])}
        data-testid={`text-dua-${dua.id}`}
      >
        {dua.text}
      </motion.p>

      <motion.div
        layout="position"
        className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-[11px] font-medium tracking-[0.02em]"
      >
        {size === "S" ? (
          compactMeta ? <span className="truncate">{compactMeta}</span> : <span />
        ) : metaParts.length > 0 ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {metaParts.map((part) => (
              <span key={part}>{part}</span>
            ))}
          </div>
        ) : (
          <span />
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onMarkAnswered();
          }}
          className="min-h-[44px] -my-3 py-3 inline-flex items-center underline underline-offset-4 hover:opacity-80 focus-visible:outline-current shrink-0"
          data-testid={`button-tile-answer-${dua.id}`}
        >
          Mark as answered
        </button>
      </motion.div>
    </motion.div>
  );
}
