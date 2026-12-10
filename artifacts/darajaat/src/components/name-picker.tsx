import { useMemo, useState } from "react";
import { Search, X, Sparkle } from "lucide-react";
import { NAMES, CATEGORY_NAME_SUGGESTIONS, DEFAULT_SUGGESTIONS, getName, type AllahName } from "@/lib/names";
import { cn } from "@/lib/utils";

interface Props {
  category: string;
  value?: number;
  onChange: (id?: number) => void;
}

export function NamePicker({ category, value, onChange }: Props) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const suggested = CATEGORY_NAME_SUGGESTIONS[category] ?? DEFAULT_SUGGESTIONS;
  const selected = getName(value);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const filtered = t
      ? NAMES.filter(
          (n) =>
            n.transliteration.toLowerCase().includes(t) ||
            n.meaning.toLowerCase().includes(t) ||
            n.arabic.includes(q.trim()) ||
            String(n.id) === t,
        )
      : NAMES;
    const sug = filtered.filter((n) => suggested.includes(n.id));
    const rest = filtered.filter((n) => !suggested.includes(n.id));
    return { sug, rest };
  }, [q, suggested]);

  const Row = ({ n, hint }: { n: AllahName; hint?: boolean }) => (
    <button
      type="button"
      data-testid={`option-name-${n.id}`}
      onClick={() => {
        onChange(n.id);
        setOpen(false);
        setQ("");
      }}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors",
        value === n.id ? "bg-[hsl(158_45%_14%)] text-[hsl(42_50%_90%)]" : "hover:bg-[hsl(42_40%_84%)]",
        hint && value !== n.id && "bg-[hsl(42_60%_86%)]",
      )}
    >
      <span className="w-7 text-[11px] tabular-nums opacity-50">{n.id}</span>
      <span className="flex-1 min-w-0">
        <span className="block font-display text-lg leading-tight font-semibold">{n.transliteration}</span>
        <span className="block text-xs opacity-70 truncate">{n.meaning}</span>
      </span>
      <span className="font-arabic text-xl" dir="rtl">{n.arabic}</span>
    </button>
  );

  return (
    <div>
      {selected && !open ? (
        <div className="flex items-center gap-3 rounded-2xl border border-[hsl(42_45%_70%)] bg-[hsl(42_55%_88%)] px-4 py-3">
          <span className="font-arabic text-2xl text-[hsl(158_45%_18%)]" dir="rtl">{selected.arabic}</span>
          <span className="flex-1 min-w-0">
            <span className="block font-display text-lg font-semibold leading-tight">{selected.transliteration}</span>
            <span className="block text-xs opacity-70">{selected.meaning}</span>
          </span>
          <button type="button" onClick={() => setOpen(true)} className="text-xs underline underline-offset-4 opacity-70 hover:opacity-100" data-testid="button-change-name">Change</button>
          <button type="button" onClick={() => onChange(undefined)} aria-label="Remove Name" className="p-1 rounded-full hover:bg-black/5" data-testid="button-clear-name"><X className="w-4 h-4" /></button>
        </div>
      ) : !open ? (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            {suggested.slice(0, 4).map((id) => {
              const n = getName(id)!;
              return (
                <button
                  type="button"
                  key={id}
                  onClick={() => onChange(id)}
                  data-testid={`button-suggest-name-${id}`}
                  className="flex items-center gap-2 rounded-full border border-[hsl(42_45%_70%)] px-3 py-1.5 text-sm hover:bg-[hsl(42_55%_86%)] transition-colors"
                >
                  <span className="font-arabic text-base leading-none">{n.arabic}</span>
                  <span className="font-display font-semibold">{n.transliteration}</span>
                </button>
              );
            })}
          </div>
          <button type="button" onClick={() => setOpen(true)} className="text-sm underline underline-offset-4 opacity-70 hover:opacity-100" data-testid="button-browse-names">
            Browse all 99 Names
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-[hsl(42_40%_75%)] bg-[hsl(42_50%_91%)] overflow-hidden">
          <div className="flex items-center gap-2 px-3 py-2 border-b border-[hsl(42_40%_78%)]">
            <Search className="w-4 h-4 opacity-50" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name, meaning or number"
              className="flex-1 bg-transparent outline-none text-sm py-1.5 placeholder:opacity-50"
              data-testid="input-search-names"
            />
            <button type="button" onClick={() => setOpen(false)} className="text-xs opacity-60 hover:opacity-100" data-testid="button-close-names">Close</button>
          </div>
          <div className="max-h-72 overflow-y-auto p-1.5">
            {list.sug.length > 0 && (
              <>
                <p className="flex items-center gap-1.5 px-3 pt-2 pb-1 text-[11px] uppercase tracking-[0.18em] text-[hsl(42_55%_35%)]">
                  <Sparkle className="w-3 h-3" /> Suggested for {category}
                </p>
                {list.sug.map((n) => <Row key={n.id} n={n} hint />)}
                <div className="h-px bg-[hsl(42_40%_78%)] my-2 mx-3" />
              </>
            )}
            {list.rest.map((n) => <Row key={n.id} n={n} />)}
            {list.sug.length + list.rest.length === 0 && (
              <p className="text-center text-sm opacity-60 py-8">No Name matches that search.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
