import { useState } from "react";
import { motion } from "framer-motion";
import { X, Plus, Trash2, Check, RotateCcw } from "lucide-react";
import { actions, categoryColor, PRESET_CATEGORIES, useStore, type Dua, type Importance } from "@/lib/store";
import { NamePicker } from "@/components/name-picker";
import { cn } from "@/lib/utils";

interface Props {
  dua?: Dua;
  onClose: () => void;
}

const IMPORTANCE: { v: Importance; label: string; hint: string }[] = [
  { v: "normal", label: "Normal", hint: "Held steadily" },
  { v: "high", label: "High", hint: "Close to the heart" },
  { v: "urgent", label: "Urgent", hint: "Needed now" },
];

function Label({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] uppercase tracking-[0.2em] text-[hsl(158_30%_30%)] mb-2.5">{children}</p>;
}

export function DuaEditor({ dua, onClose }: Props) {
  const { customCategories } = useStore();
  const [text, setText] = useState(dua?.text ?? "");
  const [category, setCategory] = useState(dua?.category ?? "Myself");
  const [nameId, setNameId] = useState<number | undefined>(dua?.allahNameId);
  const [importance, setImportance] = useState<Importance>(dua?.importance ?? "normal");
  const [deadline, setDeadline] = useState(dua?.deadline ?? "");
  const [newCat, setNewCat] = useState<string | null>(null);
  const [mode, setMode] = useState<"edit" | "answer" | "delete">("edit");
  const [note, setNote] = useState(dua?.answeredNote ?? "");
  const [error, setError] = useState("");

  const cats = [...PRESET_CATEGORIES, ...customCategories];

  const save = () => {
    if (!text.trim()) {
      setError("Write the dua before saving it.");
      return;
    }
    const payload = { text: text.trim(), category, allahNameId: nameId, importance, deadline: deadline || undefined };
    if (dua) actions.update(dua.id, payload);
    else actions.add(payload);
    onClose();
  };

  const addCat = () => {
    if (newCat?.trim()) {
      actions.addCategory(newCat);
      setCategory(newCat.trim());
    }
    setNewCat(null);
  };

  return (
    <motion.div className="fixed inset-0 z-50 flex items-end md:items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-[hsl(158_50%_4%/0.7)] backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="parchment relative w-full md:max-w-xl max-h-[94dvh] overflow-y-auto rounded-t-[2rem] md:rounded-[2rem] shadow-2xl"
        role="dialog"
        data-testid="dialog-dua-editor"
      >
        <div className="sticky top-0 z-10 parchment flex items-center justify-between px-6 pt-5 pb-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[hsl(42_55%_38%)]">{dua ? "Tend this dua" : "A new intention"}</p>
            <h2 className="font-display text-3xl font-semibold leading-tight">{dua ? "Edit dua" : "Write a dua"}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-black/5" aria-label="Close" data-testid="button-close-editor">
            <X className="w-5 h-5" />
          </button>
        </div>

        {mode === "edit" && (
          <div className="px-6 pb-6 space-y-7">
            <div>
              <textarea
                autoFocus={!dua}
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setError("");
                }}
                rows={4}
                placeholder="Ya Allah..."
                className="w-full resize-none bg-[hsl(42_50%_97%/0.6)] rounded-2xl border border-[hsl(42_35%_78%)] px-4 py-3 font-display text-xl leading-snug outline-none focus:border-[hsl(42_62%_50%)] focus:ring-4 focus:ring-[hsl(42_62%_58%/0.2)] transition"
                data-testid="input-dua-text"
              />
              {error && <p className="text-sm text-[hsl(4_55%_45%)] mt-1.5" data-testid="text-error">{error}</p>}
            </div>

            <div>
              <Label>Category</Label>
              <div className="flex flex-wrap gap-2">
                {cats.map((c) => {
                  const active = c === category;
                  const col = categoryColor(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCategory(c)}
                      data-testid={`button-category-${c}`}
                      className={cn("rounded-full px-3.5 py-1.5 text-sm border transition-all", active ? "text-[hsl(42_50%_95%)] shadow-md" : "hover:bg-black/5")}
                      style={active ? { background: col, borderColor: col } : { borderColor: `${col}66`, color: col }}
                    >
                      {c}
                    </button>
                  );
                })}
                {newCat === null ? (
                  <button type="button" onClick={() => setNewCat("")} className="rounded-full px-3 py-1.5 text-sm border border-dashed border-[hsl(158_20%_50%)] flex items-center gap-1 opacity-70 hover:opacity-100" data-testid="button-add-category">
                    <Plus className="w-3.5 h-3.5" /> Custom
                  </button>
                ) : (
                  <span className="flex items-center gap-1 rounded-full border border-[hsl(42_45%_60%)] pl-3 pr-1 py-0.5">
                    <input
                      autoFocus
                      value={newCat}
                      onChange={(e) => setNewCat(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCat())}
                      placeholder="Category name"
                      className="bg-transparent outline-none text-sm w-28"
                      data-testid="input-new-category"
                    />
                    <button type="button" onClick={addCat} className="p-1 rounded-full bg-[hsl(158_45%_14%)] text-[hsl(42_50%_90%)]" data-testid="button-save-category">
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
              </div>
            </div>

            <div>
              <Label>Call upon Him by a Name <span className="normal-case tracking-normal opacity-60">(optional)</span></Label>
              <NamePicker category={category} value={nameId} onChange={setNameId} />
            </div>

            <div>
              <Label>Importance</Label>
              <div className="grid grid-cols-3 gap-2">
                {IMPORTANCE.map((i) => (
                  <button
                    key={i.v}
                    type="button"
                    onClick={() => setImportance(i.v)}
                    data-testid={`button-importance-${i.v}`}
                    className={cn(
                      "rounded-2xl border px-3 py-2.5 text-left transition-all",
                      importance === i.v ? "bg-[hsl(158_45%_14%)] text-[hsl(42_50%_92%)] border-transparent" : "border-[hsl(42_35%_75%)] hover:bg-black/5",
                    )}
                  >
                    <span className="block font-display text-lg font-semibold leading-none">{i.label}</span>
                    <span className="block text-[11px] opacity-70 mt-1">{i.hint}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label>Deadline <span className="normal-case tracking-normal opacity-60">(optional)</span></Label>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="rounded-xl border border-[hsl(42_35%_75%)] bg-[hsl(42_50%_97%/0.6)] px-3 py-2 text-sm outline-none focus:border-[hsl(42_62%_50%)]"
                  data-testid="input-deadline"
                />
                {deadline && (
                  <button type="button" onClick={() => setDeadline("")} className="text-xs underline underline-offset-4 opacity-60" data-testid="button-clear-deadline">Clear</button>
                )}
              </div>
            </div>

            <button onClick={save} className="w-full rounded-full bg-[hsl(158_45%_12%)] text-[hsl(42_55%_88%)] py-3.5 font-display text-xl font-semibold hover:bg-[hsl(158_45%_16%)] active:scale-[0.99] transition" data-testid="button-save-dua">
              {dua ? "Save changes" : "Place on the board"}
            </button>

            {dua && (
              <div className="flex gap-2 pt-1">
                {dua.status === "active" ? (
                  <button onClick={() => setMode("answer")} className="flex-1 flex items-center justify-center gap-2 rounded-full border border-[hsl(42_55%_50%)] text-[hsl(42_60%_30%)] py-2.5 text-sm hover:bg-[hsl(42_60%_85%)] transition" data-testid="button-mark-answered">
                    <Check className="w-4 h-4" /> Allah answered this
                  </button>
                ) : (
                  <button onClick={() => { actions.reactivate(dua.id); onClose(); }} className="flex-1 flex items-center justify-center gap-2 rounded-full border border-[hsl(158_30%_40%)] py-2.5 text-sm hover:bg-black/5" data-testid="button-reactivate">
                    <RotateCcw className="w-4 h-4" /> Move back to active
                  </button>
                )}
                <button onClick={() => setMode("delete")} className="flex items-center justify-center gap-2 rounded-full border border-[hsl(4_45%_60%)] text-[hsl(4_50%_42%)] px-4 py-2.5 text-sm hover:bg-[hsl(4_60%_92%)] transition" data-testid="button-delete-dua">
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            )}
          </div>
        )}

        {mode === "answer" && dua && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="px-6 pb-7 space-y-5">
            <p className="font-arabic text-3xl text-center text-[hsl(42_60%_35%)]" dir="rtl">الْحَمْدُ لِلَّهِ</p>
            <p className="font-display text-xl text-center italic">"{dua.text}"</p>
            <div>
              <Label>How did Allah answer it? <span className="normal-case tracking-normal opacity-60">(optional)</span></Label>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="Write what happened, so you remember..." className="w-full resize-none rounded-2xl border border-[hsl(42_35%_78%)] bg-[hsl(42_50%_97%/0.6)] px-4 py-3 outline-none focus:border-[hsl(42_62%_50%)]" data-testid="input-answered-note" />
            </div>
            <div className="flex gap-2">
              <button onClick={() => setMode("edit")} className="flex-1 rounded-full border border-[hsl(42_35%_70%)] py-3 text-sm" data-testid="button-cancel-answer">Back</button>
              <button onClick={() => { actions.answer(dua.id, note.trim()); onClose(); }} className="flex-[2] rounded-full bg-[hsl(42_62%_52%)] text-[hsl(158_45%_10%)] py-3 font-display text-lg font-semibold" data-testid="button-confirm-answer">
                Move to Barakah list
              </button>
            </div>
          </motion.div>
        )}

        {mode === "delete" && dua && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="px-6 pb-7 space-y-5 text-center">
            <p className="font-display text-2xl">Remove this dua from your notebook?</p>
            <p className="text-sm opacity-70">It will be deleted from this device. This cannot be undone.</p>
            <div className="flex gap-2">
              <button onClick={() => setMode("edit")} className="flex-1 rounded-full border border-[hsl(42_35%_70%)] py-3 text-sm" data-testid="button-cancel-delete">Keep it</button>
              <button onClick={() => { actions.remove(dua.id); onClose(); }} className="flex-1 rounded-full bg-[hsl(4_50%_45%)] text-[hsl(42_50%_95%)] py-3 text-sm font-medium" data-testid="button-confirm-delete">Delete</button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}
