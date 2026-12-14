import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { actions, type ParseBackupResult } from "@/lib/store";

interface Props {
  result: ParseBackupResult;
  fileName: string;
  onChooseAnother: () => void;
  onClose: () => void;
}

export function ImportSheet({ result, fileName, onChooseAnother, onClose }: Props) {
  const [confirmReplace, setConfirmReplace] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const summary = result.ok
    ? (() => {
        const totalDuas = result.data.duas.length;
        const answeredDuas = result.data.duas.filter((d) => d.status === "answered").length;
        const totalReflections = result.data.reflections.length;
        return `${totalDuas} ${totalDuas === 1 ? "dua" : "duas"}, ${answeredDuas} answered, ${totalReflections} ${
          totalReflections === 1 ? "reflection" : "reflections"
        }`;
      })()
    : "";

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
        aria-labelledby="import-sheet-title"
        data-testid="dialog-import-sheet"
      >
        <div className="flex items-center justify-between gap-4">
          <h2
            id="import-sheet-title"
            className="font-editorial text-2xl font-semibold text-[#161616] leading-tight"
          >
            {!result.ok
              ? "Could not import file"
              : confirmReplace
                ? "Replace everything?"
                : "Import backup"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] -mr-2 inline-flex items-center justify-center text-[#161616] hover:text-[#6B6B6B]"
            aria-label="Close"
            data-testid="button-close-import-sheet"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {!result.ok ? (
          <>
            <p className="mt-3 text-xs text-[#6B6B6B] truncate">{fileName}</p>
            <p
              className="mt-3 text-sm text-[#C23B20] leading-relaxed"
              data-testid="text-import-error"
            >
              {result.error}
            </p>
            <div className="mt-6 flex items-center gap-6">
              <button
                type="button"
                onClick={onChooseAnother}
                className="min-h-[44px] rounded-[4px] bg-[#161616] text-white px-5 py-3 text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#2C2C2C] transition-colors"
                data-testid="button-import-retry"
              >
                Choose another file
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-2 text-sm text-[#6B6B6B] underline underline-offset-4 hover:text-[#161616]"
                data-testid="button-import-cancel"
              >
                Close
              </button>
            </div>
          </>
        ) : confirmReplace ? (
          <>
            <p className="mt-3 text-sm text-[#6B6B6B] leading-relaxed">
              This will replace all current duas, reflections, activity logs, and settings on this
              device with {summary}. This cannot be undone.
            </p>
            <div className="mt-6 flex items-center gap-6">
              <button
                type="button"
                onClick={() => {
                  actions.importBackup(result.data, "replace");
                  onClose();
                }}
                className="min-h-[44px] rounded-[4px] bg-[#161616] text-white px-5 py-3 text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#2C2C2C] transition-colors"
                data-testid="button-confirm-replace"
              >
                Replace everything
              </button>
              <button
                type="button"
                onClick={() => setConfirmReplace(false)}
                className="min-h-[44px] px-2 text-sm text-[#6B6B6B] underline underline-offset-4 hover:text-[#161616]"
                data-testid="button-cancel-replace"
              >
                Back
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="mt-3 text-xs text-[#6B6B6B] truncate">{fileName}</p>
            <p
              className="mt-3 font-editorial text-xl font-medium text-[#161616]"
              data-testid="text-import-summary"
            >
              {summary}
            </p>
            <p className="mt-2 text-xs text-[#6B6B6B] leading-relaxed">
              Merge keeps your existing entries and skips any matching IDs.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => {
                  actions.importBackup(result.data, "merge");
                  onClose();
                }}
                className="min-h-[44px] rounded-[4px] bg-[#161616] text-white px-5 py-3 text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#2C2C2C] transition-colors"
                data-testid="button-import-merge"
              >
                Merge
              </button>
              <button
                type="button"
                onClick={() => setConfirmReplace(true)}
                className="min-h-[44px] px-2 text-sm text-[#C23B20] underline underline-offset-4 hover:opacity-80"
                data-testid="button-import-replace"
              >
                Replace everything
              </button>
              <button
                type="button"
                onClick={onClose}
                className="ml-auto min-h-[44px] px-2 text-sm text-[#6B6B6B] underline underline-offset-4 hover:text-[#161616]"
                data-testid="button-import-cancel"
              >
                Cancel
              </button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}
