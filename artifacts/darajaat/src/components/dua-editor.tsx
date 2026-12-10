import { useState } from "react";
import { motion } from "framer-motion";
import { X, Plus, Check } from "lucide-react";
import { actions, categoryPalette, PRESET_CATEGORIES, useStore, type Dua, type Importance } from "@/lib/store";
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
  return (
    <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#6B6B6B] mb-2">
      {children}
    </p>
  );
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
    <motion.div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="absolute inset-0 bg-[#161616]/50" onClick={onClose} />
      <motion.div
        initial={{ y: 32, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 32, opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="relative w-full md:max-w-xl max-h-[94dvh] overflow-y-auto bg-white text-[#161616] rounded-t-[4px] md:rounded-[4px]"
        role="dialog"
        data-testid="dialog-dua-editor"
      >
        <div className="sticky top-0 z-10 bg-white border-b border-[#E5E5E5] flex items-center justify-between px-6 py-4">
          <h2 className="font-editorial text-2xl font-semibold leading-tight text-[#161616]">
            {dua ? "Edit dua" : "Add a dua"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 -mr-2 text-[#161616] hover:text-[#6B6B6B]"
            aria-label="Close"
            data-testid="button-close-editor"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {mode === "edit" && (
          <div className="p-6 space-y-6">
            <div>
              <Label>Your dua</Label>
              <textarea
                autoFocus={!dua}
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setError("");
                }}
                rows={4}
                placeholder="Ya Allah..."
                className="w-full resize-none bg-white rounded-[4px] border border-[#D4D4D4] px-4 py-4 font-editorial text-xl leading-snug text-[#161616] placeholder:text-[#6B6B6B] outline-none focus:border-[#161616]"
                data-testid="input-dua-text"
              />
              {error && (
                <p className="text-xs text-[#D9482B] mt-2" data-testid="text-error">
                  {error}
                </p>
              )}
            </div>

            <div>
              <Label>Category</Label>
              <div className="flex flex-wrap gap-2">
                {cats.map((c) => {
                  const active = c === category;
                  const pal = categoryPalette(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCategory(c)}
                      data-testid={`button-category-${c}`}
                      className={cn(
                        "rounded-[4px] px-3 py-2 text-xs font-medium uppercase tracking-[0.08em] flex items-center gap-2 transition-colors",
                        !active && "bg-[#F7F7F5] text-[#161616] hover:bg-[#EAEAE6]",
                      )}
                      style={active ? { backgroundColor: pal.bg, color: pal.text } : undefined}
                    >
                      {!active && (
                        <span className="w-2 h-2 rounded-[1px]" style={{ backgroundColor: pal.bg }} />
                      )}
                      {c}
                    </button>
                  );
                })}
                {newCat === null ? (
                  <button
                    type="button"
                    onClick={() => setNewCat("")}
                    className="rounded-[4px] border border-dashed border-[#B5B5B5] px-3 py-2 text-xs font-medium uppercase tracking-[0.08em] text-[#6B6B6B] hover:text-[#161616] hover:border-[#161616] flex items-center gap-1"
                    data-testid="button-add-category"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.75} /> Custom
                  </button>
                ) : (
                  <span className="flex items-center gap-1 rounded-[4px] border border-[#161616] pl-3 pr-1 py-1">
                    <input
                      autoFocus
                      value={newCat}
                      onChange={(e) => setNewCat(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCat())}
                      placeholder="Category name"
                      className="bg-transparent outline-none text-xs w-28 text-[#161616]"
                      data-testid="input-new-category"
                    />
                    <button
                      type="button"
                      onClick={addCat}
                      className="p-1.5 rounded-[2px] bg-[#161616] text-white"
                      aria-label="Save category"
                      data-testid="button-save-category"
                    >
                      <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  </span>
                )}
              </div>
            </div>

            <div>
              <Label>
                Name of Allah <span className="normal-case tracking-normal">(optional)</span>
              </Label>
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
                      "rounded-[4px] px-4 py-3 text-left transition-colors",
                      importance === i.v
                        ? "bg-[#161616] text-white"
                        : "bg-[#F7F7F5] text-[#161616] hover:bg-[#EAEAE6]",
                    )}
                  >
                    <span className="block font-editorial text-base font-medium leading-none">{i.label}</span>
                    <span className={cn("block text-[11px] mt-1", importance === i.v ? "text-white/75" : "text-[#6B6B6B]")}>
                      {i.hint}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label>
                Deadline <span className="normal-case tracking-normal">(optional)</span>
              </Label>
              <div className="flex items-center gap-4">
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="rounded-[4px] border border-[#D4D4D4] bg-white px-4 py-2 text-sm text-[#161616] outline-none focus:border-[#161616]"
                  data-testid="input-deadline"
                />
                {deadline && (
                  <button
                    type="button"
                    onClick={() => setDeadline("")}
                    className="text-xs text-[#6B6B6B] underline underline-offset-4 hover:text-[#161616]"
                    data-testid="button-clear-deadline"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <button
              onClick={save}
              className="w-full rounded-[4px] bg-[#161616] text-white py-4 text-xs font-medium uppercase tracking-[0.1em] hover:bg-[#2C2C2C] transition-colors"
              data-testid="button-save-dua"
            >
              {dua ? "Save changes" : "Add to board"}
            </button>

            {dua && (
              <div className="flex items-center justify-between pt-2 border-t border-[#E5E5E5]">
                {dua.status === "active" ? (
                  <button
                    onClick={() => setMode("answer")}
                    className="text-sm text-[#161616] underline underline-offset-4 hover:text-[#6B6B6B]"
                    data-testid="button-mark-answered"
                  >
                    Allah answered this
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      actions.reactivate(dua.id);
                      onClose();
                    }}
                    className="text-sm text-[#161616] underline underline-offset-4 hover:text-[#6B6B6B]"
                    data-testid="button-reactivate"
                  >
                    Move back to active
                  </button>
                )}
                <button
                  onClick={() => setMode("delete")}
                  className="text-sm text-[#D9482B] underline underline-offset-4 hover:opacity-80"
                  data-testid="button-delete-dua"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        )}

        {mode === "answer" && dua && (
          <div className="p-6 space-y-6">
            <p className="font-arabic text-3xl text-[#161616]" dir="rtl">الْحَمْدُ لِلَّهِ</p>
            <p className="font-editorial text-xl leading-snug text-[#161616]">"{dua.text}"</p>
            <div>
              <Label>
                How did Allah answer it? <span className="normal-case tracking-normal">(optional)</span>
              </Label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                placeholder="Write what happened, so you remember..."
                className="w-full resize-none rounded-[4px] border border-[#D4D4D4] bg-white px-4 py-4 font-editorial text-lg text-[#161616] placeholder:text-[#6B6B6B] outline-none focus:border-[#161616]"
                data-testid="input-answered-note"
              />
            </div>
            <div className="flex items-center gap-6">
              <button
                onClick={() => {
                  actions.answer(dua.id, note.trim());
                  onClose();
                }}
                className="rounded-[4px] bg-[#161616] text-white px-6 py-4 text-xs font-medium uppercase tracking-[0.1em] hover:bg-[#2C2C2C]"
                data-testid="button-confirm-answer"
              >
                Move to Barakah list
              </button>
              <button
                onClick={() => setMode("edit")}
                className="text-sm text-[#6B6B6B] underline underline-offset-4 hover:text-[#161616]"
                data-testid="button-cancel-answer"
              >
                Back
              </button>
            </div>
          </div>
        )}

        {mode === "delete" && dua && (
          <div className="p-6 space-y-6">
            <div>
              <p className="font-editorial text-2xl font-medium text-[#161616]">Remove this dua?</p>
              <p className="text-sm text-[#6B6B6B] mt-2">
                It will be deleted from this device. This cannot be undone.
              </p>
            </div>
            <div className="flex items-center gap-6">
              <button
                onClick={() => {
                  actions.remove(dua.id);
                  onClose();
                }}
                className="rounded-[4px] bg-[#161616] text-white px-6 py-4 text-xs font-medium uppercase tracking-[0.1em] hover:bg-[#2C2C2C]"
                data-testid="button-confirm-delete"
              >
                Delete
              </button>
              <button
                onClick={() => setMode("edit")}
                className="text-sm text-[#6B6B6B] underline underline-offset-4 hover:text-[#161616]"
                data-testid="button-cancel-delete"
              >
                Keep it
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
