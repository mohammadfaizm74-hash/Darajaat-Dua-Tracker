import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { NAMES, getName, getSuggestedNameIds, type AllahName } from "@/lib/names";
import { cn } from "@/lib/utils";

interface Props {
  category: string;
  value?: number;
  onChange: (id?: number) => void;
}

export function NamePicker({ category, value, onChange }: Props) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const suggestedIds = getSuggestedNameIds(category);
  const selected = getName(value);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const matches = (n: AllahName) =>
      !t ||
      n.transliteration.toLowerCase().includes(t) ||
      n.meaning.toLowerCase().includes(t) ||
      n.arabic.includes(q.trim()) ||
      String(n.id) === t;

    const sug = suggestedIds
      .map((id) => getName(id))
      .filter((n): n is AllahName => Boolean(n && matches(n)));
    const sugSet = new Set(suggestedIds);
    const rest = NAMES.filter((n) => !sugSet.has(n.id) && matches(n));
    return { sug, rest };
  }, [q, suggestedIds]);

  const Row = ({ n }: { n: AllahName }) => (
    <button
      type="button"
      data-testid={`option-name-${n.id}`}
      onClick={() => {
        onChange(n.id);
        setOpen(false);
        setQ("");
      }}
      className={cn(
        "w-full min-h-[44px] flex items-center gap-4 px-4 py-2 rounded-[4px] text-left transition-colors",
        value === n.id
          ? "bg-[#161616] text-white"
          : "text-[#161616] hover:bg-[#F7F7F5]",
      )}
    >
      <span className="flex-1 min-w-0">
        <span className="block font-editorial text-base font-medium leading-tight">{n.transliteration}</span>
        <span className={cn("block text-xs truncate mt-0.5", value === n.id ? "text-white/80" : "text-[#6B6B6B]")}>
          {n.meaning}
        </span>
      </span>
      <span className="font-arabic text-xl shrink-0" dir="rtl">{n.arabic}</span>
    </button>
  );

  return (
    <div>
      {selected && !open ? (
        <div className="flex items-center gap-4 rounded-[4px] bg-[#F7F7F5] px-4 py-3">
          <span className="font-arabic text-2xl text-[#161616]" dir="rtl">{selected.arabic}</span>
          <span className="flex-1 min-w-0">
            <span className="block font-editorial text-lg font-medium leading-tight text-[#161616]">{selected.transliteration}</span>
            <span className="block text-xs text-[#6B6B6B] mt-0.5">{selected.meaning}</span>
          </span>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="min-h-[44px] px-2 text-xs font-medium text-[#161616] underline underline-offset-4"
            data-testid="button-change-name"
          >
            Change
          </button>
          <button
            type="button"
            onClick={() => onChange(undefined)}
            aria-label="Remove Name"
            className="min-w-[44px] min-h-[44px] -mr-2 inline-flex items-center justify-center text-[#6B6B6B] hover:text-[#161616]"
            data-testid="button-clear-name"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
      ) : !open ? (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {suggestedIds.map((id) => {
              const n = getName(id);
              if (!n) return null;
              return (
                <button
                  type="button"
                  key={id}
                  onClick={() => onChange(id)}
                  data-testid={`button-suggest-name-${id}`}
                  className="min-h-[44px] flex items-center gap-2 rounded-[4px] bg-[#F7F7F5] px-3 py-1.5 text-sm text-[#161616] hover:bg-[#EAEAE6] transition-colors"
                >
                  <span className="font-arabic text-base">{n.arabic}</span>
                  <span className="font-editorial font-medium">{n.transliteration}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="min-h-[44px] inline-flex items-center text-sm text-[#161616] underline underline-offset-4 hover:text-[#6B6B6B]"
            data-testid="button-browse-names"
          >
            Browse all 99 Names
          </button>
        </div>
      ) : (
        <div className="rounded-[4px] border border-[#D4D4D4] bg-white overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-1 border-b border-[#E5E5E5]">
            <input
              autoFocus
              aria-label="Search 99 Names of Allah"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by Arabic, transliteration or meaning"
              className="flex-1 min-h-[44px] bg-transparent outline-none text-sm py-2 text-[#161616] placeholder:text-[#6B6B6B]"
              data-testid="input-search-names"
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="min-h-[44px] px-2 text-xs font-medium text-[#161616] underline underline-offset-4"
              data-testid="button-close-names"
            >
              Close
            </button>
          </div>
          <div className="max-h-72 overflow-y-auto p-2">
            {list.sug.length > 0 && (
              <>
                <p className="px-4 pt-2 pb-1 text-[11px] font-medium uppercase tracking-[0.1em] text-[#6B6B6B]">
                  Suggested for {category}
                </p>
                {list.sug.map((n) => <Row key={n.id} n={n} />)}
                <div className="h-px bg-[#E5E5E5] my-2 mx-4" />
              </>
            )}
            {list.rest.map((n) => <Row key={n.id} n={n} />)}
            {list.sug.length + list.rest.length === 0 && (
              <p className="text-center text-sm text-[#6B6B6B] py-8">No Name matches that search.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
