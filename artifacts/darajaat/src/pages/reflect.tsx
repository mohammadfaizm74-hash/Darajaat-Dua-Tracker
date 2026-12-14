import { useState } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import {
  actions,
  categoryColor,
  formatAddedDate,
  useStore,
  type Dua,
  type Reflection,
} from "@/lib/store";
import { ReflectionEditor } from "@/components/reflection-editor";
import { DeviceFooter } from "@/components/device-footer";
import { cn } from "@/lib/utils";

function ReflectionRow({
  entry,
  linkedDua,
  onEdit,
}: {
  entry: Reflection;
  linkedDua?: Dua;
  onEdit: () => void;
}) {
  const [confirm, setConfirm] = useState(false);

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className={cn("relative py-6", linkedDua && "pl-5")}
      data-testid={`card-reflection-${entry.id}`}
    >
      {linkedDua && (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-[6px]"
          style={{ backgroundColor: categoryColor(linkedDua.category) }}
        />
      )}

      <div className="flex items-baseline justify-between gap-6">
        <span className="text-xs tabular-nums text-[#6B6B6B]" data-testid={`text-reflection-date-${entry.id}`}>
          {formatAddedDate(entry.createdAt)}
        </span>
        {entry.kind === "step" && entry.doneAt && (
          <span className="text-xs tabular-nums text-[#161616]" data-testid={`text-step-done-${entry.id}`}>
            Done {formatAddedDate(entry.doneAt)}
          </span>
        )}
      </div>

      {entry.question && (
        <p className="mt-2 font-editorial italic text-sm text-[#6B6B6B]">
          {entry.question}
        </p>
      )}

      <p
        className="mt-1.5 font-editorial text-xl md:text-2xl font-medium leading-[1.35] text-[#161616] whitespace-pre-wrap"
        data-testid={`text-reflection-body-${entry.id}`}
      >
        {entry.text}
      </p>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 mt-3 text-xs text-[#6B6B6B]">
        {confirm ? (
          <>
            <span className="font-medium text-[#161616] mr-auto">
              Delete this reflection? This can&apos;t be undone.
            </span>
            <button
              type="button"
              onClick={() => setConfirm(false)}
              className="min-h-[44px] inline-flex items-center underline underline-offset-4 hover:text-[#161616]"
              data-testid={`button-cancel-delete-reflection-${entry.id}`}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => actions.removeReflection(entry.id)}
              className="min-h-[44px] rounded-[4px] bg-[#161616] text-white px-4 py-2 text-xs font-medium uppercase tracking-[0.08em]"
              data-testid={`button-confirm-delete-reflection-${entry.id}`}
            >
              Delete
            </button>
          </>
        ) : (
          <>
            {entry.kind === "step" && (
              <button
                type="button"
                onClick={() => actions.toggleStepDone(entry.id)}
                aria-pressed={Boolean(entry.doneAt)}
                aria-label={entry.doneAt ? "Mark step not done" : "Mark step done"}
                className="min-h-[44px] inline-flex items-center gap-2 text-[#161616] hover:text-[#6B6B6B]"
                data-testid={`button-toggle-step-${entry.id}`}
              >
                <span
                  className={cn(
                    "w-4 h-4 rounded-[2px] border inline-flex items-center justify-center transition-colors",
                    entry.doneAt
                      ? "bg-[#161616] border-[#161616] text-white"
                      : "border-[#B5B5B5] bg-white",
                  )}
                >
                  {entry.doneAt && <Check className="w-3 h-3" strokeWidth={2.5} />}
                </span>
                <span>{entry.doneAt ? "Done" : "Step"}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onEdit}
              className="min-h-[44px] inline-flex items-center underline underline-offset-4 hover:text-[#161616]"
              data-testid={`button-edit-reflection-${entry.id}`}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => setConfirm(true)}
              className="ml-auto min-h-[44px] inline-flex items-center underline underline-offset-4 hover:text-[#C23B20]"
              data-testid={`button-delete-reflection-${entry.id}`}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </motion.li>
  );
}

export default function Reflect() {
  const { reflections, duas } = useStore();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<Reflection | undefined>(undefined);

  const sorted = [...reflections].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  const openNew = () => {
    setEditingEntry(undefined);
    setEditorOpen(true);
  };

  const openEdit = (entry: Reflection) => {
    setEditingEntry(entry);
    setEditorOpen(true);
  };

  const closeEditor = () => {
    setEditorOpen(false);
    setEditingEntry(undefined);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 bg-white min-h-dvh">
      <header className="pt-8 md:pt-12 pb-8 border-b border-[#E5E5E5]">
        <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-6">
          <Link
            href="/"
            className="min-h-[44px] inline-flex items-center text-xs font-medium uppercase tracking-[0.08em] text-[#6B6B6B] hover:text-[#161616]"
            data-testid="link-back-home"
          >
            Board
          </Link>
          <Link
            href="/barakah"
            className="min-h-[44px] inline-flex items-center text-xs font-medium uppercase tracking-[0.08em] text-[#6B6B6B] hover:text-[#161616]"
            data-testid="link-barakah"
          >
            Barakah
          </Link>
          <span
            aria-current="page"
            className="min-h-[44px] inline-flex items-center text-xs font-medium uppercase tracking-[0.08em] text-[#161616] underline underline-offset-4 decoration-2"
          >
            Reflect
          </span>
          <Link
            href="/week"
            className="min-h-[44px] inline-flex items-center text-xs font-medium uppercase tracking-[0.08em] text-[#6B6B6B] hover:text-[#161616]"
            data-testid="link-week"
          >
            Week
          </Link>
        </nav>

        <div className="mt-6">
          <h1 className="font-editorial text-[40px] md:text-[52px] font-semibold text-[#161616] leading-none tracking-[-0.02em]">
            Reflect
          </h1>
          <p className="font-editorial italic text-base text-[#6B6B6B] mt-3 max-w-md leading-relaxed">
            A dua and an effort travel together. Take a minute to look back and look ahead.
          </p>
          <button
            type="button"
            onClick={openNew}
            className="mt-6 min-h-[44px] inline-flex items-center justify-center rounded-[4px] bg-[#161616] text-white px-5 py-3 text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#2C2C2C] transition-colors"
            data-testid="button-new-reflection"
          >
            New reflection
          </button>
        </div>
      </header>

      <main className="mt-2">
        {sorted.length === 0 ? (
          <div className="py-16" data-testid="status-empty-reflect">
            <p className="font-editorial text-2xl font-medium text-[#161616]">
              A quiet space to notice what Allah is teaching you.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#E5E5E5]">
            <AnimatePresence initial={false}>
              {sorted.map((entry) => {
                const linkedDua = entry.duaId
                  ? duas.find((d) => d.id === entry.duaId)
                  : undefined;
                return (
                  <ReflectionRow
                    key={entry.id}
                    entry={entry}
                    linkedDua={linkedDua}
                    onEdit={() => openEdit(entry)}
                  />
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </main>

      <DeviceFooter />

      <AnimatePresence>
        {editorOpen && (
          <ReflectionEditor
            key={editingEntry?.id ?? "new"}
            entry={editingEntry}
            onClose={closeEditor}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
