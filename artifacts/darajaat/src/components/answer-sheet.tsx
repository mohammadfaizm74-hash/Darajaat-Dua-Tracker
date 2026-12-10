import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { actions, type Dua } from "@/lib/store";

interface Props {
  dua: Dua;
  onClose: () => void;
}

export function AnswerSheet({ dua, onClose }: Props) {
  const [note, setNote] = useState(dua.answeredNote ?? "");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = () => {
    actions.answer(dua.id, note.trim());
    onClose();
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="absolute inset-0 bg-[#161616]/50" onClick={onClose} />
      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 24, opacity: 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full md:max-w-md bg-white text-[#161616] rounded-t-[4px] md:rounded-[4px] border-t md:border border-[#E5E5E5] p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="answer-sheet-title"
        data-testid="dialog-answer-sheet"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 id="answer-sheet-title" className="font-editorial text-2xl font-semibold text-[#161616] leading-tight">
            How was it answered?
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] -mr-2 inline-flex items-center justify-center text-[#161616] hover:text-[#6B6B6B]"
            aria-label="Close"
            data-testid="button-close-answer-sheet"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        <p className="font-editorial italic text-base text-[#6B6B6B] mt-3 line-clamp-2">
          "{dua.text}"
        </p>

        <div className="mt-5">
          <label
            htmlFor="answer-note-input"
            className="block text-[11px] font-medium uppercase tracking-[0.1em] text-[#6B6B6B] mb-2"
          >
            Note <span className="normal-case tracking-normal">(optional)</span>
          </label>
          <textarea
            id="answer-note-input"
            autoFocus
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="Write what happened, so you remember..."
            className="w-full resize-none rounded-[4px] border border-[#D4D4D4] bg-white px-4 py-3 text-sm text-[#161616] placeholder:text-[#6B6B6B] outline-none focus:border-[#161616]"
            data-testid="input-sheet-answered-note"
          />
        </div>

        <div className="mt-6 flex items-center gap-6">
          <button
            type="button"
            onClick={submit}
            className="min-h-[44px] rounded-[4px] bg-[#161616] text-white px-6 py-3 text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#2C2C2C] transition-colors"
            data-testid="button-sheet-confirm-answer"
          >
            Move to Barakah
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-2 text-sm text-[#6B6B6B] underline underline-offset-4 hover:text-[#161616]"
            data-testid="button-sheet-cancel-answer"
          >
            Cancel
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
