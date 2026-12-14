import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { REFLECTION_QUESTIONS } from "@/lib/questions";
import { actions, useStore, type Reflection, type ReflectionKind } from "@/lib/store";
import { cn } from "@/lib/utils";

interface Props {
  entry?: Reflection;
  onClose: () => void;
}

const STEP_QUESTION = "What is one small step you'll take?";

let lastShownQuestion: string | null = null;

function pickRandomQuestion(exclude: string | null): string {
  const pool = REFLECTION_QUESTIONS.filter((q) => q !== exclude);
  const list = pool.length > 0 ? pool : REFLECTION_QUESTIONS;
  const chosen = list[Math.floor(Math.random() * list.length)];
  lastShownQuestion = chosen;
  return chosen;
}

function Label({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  if (htmlFor) {
    return (
      <label
        htmlFor={htmlFor}
        className="block text-[11px] font-medium uppercase tracking-[0.1em] text-[#6B6B6B] mb-2"
      >
        {children}
      </label>
    );
  }
  return (
    <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#6B6B6B] mb-2">
      {children}
    </p>
  );
}

export function ReflectionEditor({ entry, onClose }: Props) {
  const { duas } = useStore();
  const [kind, setKind] = useState<ReflectionKind>(entry?.kind ?? "reflection");
  const [reflectionQuestion, setReflectionQuestion] = useState<string | null>(() => {
    if (entry) {
      if (entry.kind === "reflection") return entry.question;
      return pickRandomQuestion(lastShownQuestion);
    }
    return pickRandomQuestion(lastShownQuestion);
  });
  const [text, setText] = useState(entry?.text ?? "");
  const [duaId, setDuaId] = useState(entry?.duaId ?? "");

  const activeDuas = duas.filter((d) => d.status === "active");
  const linkedMissing =
    duaId && !activeDuas.some((d) => d.id === duaId)
      ? duas.find((d) => d.id === duaId)
      : undefined;
  const selectableDuas = linkedMissing ? [linkedMissing, ...activeDuas] : activeDuas;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const displayedQuestion = kind === "step" ? STEP_QUESTION : reflectionQuestion;

  const handleAnotherQuestion = () => {
    setReflectionQuestion((prev) => pickRandomQuestion(prev ?? lastShownQuestion));
  };

  const handleWriteFreely = () => {
    setReflectionQuestion(null);
  };

  const save = () => {
    if (!text.trim()) return;
    const payload = {
      kind,
      question: displayedQuestion,
      text: text.trim(),
      duaId: duaId || null,
    };
    if (entry) actions.updateReflection(entry.id, payload);
    else actions.addReflection(payload);
    onClose();
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-stretch md:items-center justify-center md:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="hidden md:block absolute inset-0 bg-[#161616]/50" onClick={onClose} />
      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 24, opacity: 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full h-dvh md:h-auto md:max-w-xl md:max-h-[90dvh] flex flex-col bg-white text-[#161616] md:rounded-[4px] md:border md:border-[#E5E5E5] overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reflection-editor-title"
        data-testid="dialog-reflection-editor"
      >
        <div className="shrink-0 bg-white border-b border-[#E5E5E5] flex items-center justify-between px-6 py-3">
          <h2
            id="reflection-editor-title"
            className="font-editorial text-2xl font-semibold leading-tight text-[#161616]"
          >
            {entry ? "Edit reflection" : "New reflection"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] -mr-2 inline-flex items-center justify-center text-[#161616] hover:text-[#6B6B6B]"
            aria-label="Close"
            data-testid="button-close-reflection-editor"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 pb-[calc(2rem+env(safe-area-inset-bottom))] space-y-8">
          <div>
            {displayedQuestion && (
              <p
                className="font-editorial text-xl md:text-2xl font-medium leading-snug text-[#161616]"
                data-testid="text-reflection-question"
              >
                {displayedQuestion}
              </p>
            )}
            {kind === "reflection" && (
              <div className={cn("flex items-center gap-6 text-xs text-[#6B6B6B]", displayedQuestion && "mt-2")}>
                <button
                  type="button"
                  onClick={handleAnotherQuestion}
                  className="min-h-[44px] -my-2 inline-flex items-center underline underline-offset-4 hover:text-[#161616]"
                  data-testid="button-another-question"
                >
                  Another question
                </button>
                {reflectionQuestion !== null && (
                  <button
                    type="button"
                    onClick={handleWriteFreely}
                    className="min-h-[44px] -my-2 inline-flex items-center underline underline-offset-4 hover:text-[#161616]"
                    data-testid="button-write-freely"
                  >
                    Write freely
                  </button>
                )}
              </div>
            )}
          </div>

          <div>
            <textarea
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={5}
              placeholder={kind === "step" ? "I'll..." : "Write what is on your heart..."}
              className="w-full resize-none border-0 bg-transparent p-0 font-editorial text-2xl md:text-[28px] leading-[1.35] text-[#161616] placeholder:text-[#6B6B6B] outline-none focus:ring-0"
              data-testid="input-reflection-text"
            />
          </div>

          <div className="pt-6 border-t border-[#E5E5E5]">
            <Label>Kind</Label>
            <div className="flex items-center gap-6">
              <button
                type="button"
                aria-pressed={kind === "reflection"}
                onClick={() => setKind("reflection")}
                data-testid="button-kind-reflection"
                className={cn(
                  "min-h-[44px] inline-flex items-center text-base font-editorial transition-colors",
                  kind === "reflection"
                    ? "font-semibold text-[#161616] underline underline-offset-4 decoration-2"
                    : "text-[#6B6B6B] hover:text-[#161616]",
                )}
              >
                Reflection
              </button>
              <button
                type="button"
                aria-pressed={kind === "step"}
                onClick={() => setKind("step")}
                data-testid="button-kind-step"
                className={cn(
                  "min-h-[44px] inline-flex items-center text-base font-editorial transition-colors",
                  kind === "step"
                    ? "font-semibold text-[#161616] underline underline-offset-4 decoration-2"
                    : "text-[#6B6B6B] hover:text-[#161616]",
                )}
              >
                Step I&apos;ll take
              </button>
            </div>
          </div>

          <div>
            <Label htmlFor="reflection-dua-select">
              Link to a dua <span className="normal-case tracking-normal">(optional)</span>
            </Label>
            <select
              id="reflection-dua-select"
              value={duaId}
              onChange={(e) => setDuaId(e.target.value)}
              className="w-full min-h-[44px] rounded-[4px] border border-[#D4D4D4] bg-white px-4 py-2 text-sm text-[#161616] outline-none focus:border-[#161616]"
              data-testid="select-reflection-dua"
            >
              <option value="">None</option>
              {selectableDuas.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.category}: {d.text.length > 72 ? `${d.text.slice(0, 72)}...` : d.text}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-2">
            <button
              type="button"
              disabled={!text.trim()}
              onClick={save}
              className="w-full min-h-[48px] rounded-[4px] bg-[#161616] text-white py-4 text-xs font-medium uppercase tracking-[0.1em] hover:bg-[#2C2C2C] disabled:opacity-40 disabled:pointer-events-none transition-colors"
              data-testid="button-save-reflection"
            >
              {entry ? "Save changes" : "Save"}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
