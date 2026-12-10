import { useState } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { actions, categoryPalette, useStore, type Dua } from "@/lib/store";
import { getName } from "@/lib/names";
import { DeviceFooter } from "@/components/device-footer";

function AnsweredCard({ dua, i }: { dua: Dua; i: number }) {
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(dua.answeredNote ?? "");
  const [confirm, setConfirm] = useState(false);
  const palette = categoryPalette(dua.category);
  const name = getName(dua.allahNameId);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25, delay: i * 0.04 }}
      className="rounded-[4px] p-6"
      style={{ backgroundColor: palette.bg, color: palette.text }}
      data-testid={`card-answered-${dua.id}`}
    >
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-[11px] font-medium uppercase tracking-[0.1em] opacity-90">
          {dua.category}
        </span>
        {name && (
          <span className="font-arabic text-xl leading-none" dir="rtl">
            {name.arabic}
          </span>
        )}
      </div>

      <p className="font-editorial text-xl md:text-2xl font-medium leading-[1.35] mt-4">
        {dua.text}
      </p>

      <div className="mt-6 pt-4 border-t border-current/20">
        <p className="text-[11px] font-medium uppercase tracking-[0.1em] opacity-80 mb-2">
          How Allah answered it
        </p>
        {editing ? (
          <div>
            <textarea
              autoFocus
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              className="w-full resize-none bg-transparent border border-current/30 rounded-[4px] p-3 outline-none font-editorial italic text-base placeholder:opacity-60"
              placeholder="Write it down so you remember..."
              data-testid={`input-note-${dua.id}`}
            />
            <div className="flex items-center gap-4 mt-3">
              <button
                onClick={() => {
                  actions.update(dua.id, { answeredNote: note.trim() });
                  setEditing(false);
                }}
                className="rounded-[4px] bg-[#161616] text-white px-4 py-2 text-xs font-medium uppercase tracking-[0.08em]"
                data-testid={`button-save-note-${dua.id}`}
              >
                Save
              </button>
              <button
                onClick={() => {
                  setNote(dua.answeredNote ?? "");
                  setEditing(false);
                }}
                className="text-xs underline underline-offset-4 opacity-85"
                data-testid={`button-cancel-note-${dua.id}`}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="w-full text-left font-editorial italic text-base leading-relaxed opacity-95"
            data-testid={`text-note-${dua.id}`}
          >
            {dua.answeredNote ? (
              dua.answeredNote
            ) : (
              <span className="opacity-70 underline underline-offset-4">
                Add a note on how it was answered
              </span>
            )}
          </button>
        )}
      </div>

      <div className="flex items-center gap-6 mt-6 text-xs">
        {confirm ? (
          <>
            <span className="opacity-90 mr-auto">Delete permanently?</span>
            <button
              onClick={() => setConfirm(false)}
              className="underline underline-offset-4"
              data-testid={`button-cancel-delete-${dua.id}`}
            >
              Keep
            </button>
            <button
              onClick={() => actions.remove(dua.id)}
              className="rounded-[4px] bg-[#161616] text-white px-3 py-1.5 text-xs font-medium uppercase tracking-[0.08em]"
              data-testid={`button-confirm-delete-${dua.id}`}
            >
              Delete
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setEditing(true)}
              className="underline underline-offset-4 opacity-90 hover:opacity-100"
              data-testid={`button-edit-note-${dua.id}`}
            >
              Edit note
            </button>
            <button
              onClick={() => actions.reactivate(dua.id)}
              className="underline underline-offset-4 opacity-90 hover:opacity-100"
              data-testid={`button-reactivate-${dua.id}`}
            >
              Back to active
            </button>
            <button
              onClick={() => setConfirm(true)}
              className="ml-auto underline underline-offset-4 opacity-90 hover:opacity-100"
              data-testid={`button-delete-${dua.id}`}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </motion.article>
  );
}

export default function Barakah() {
  const { duas } = useStore();
  const answered = duas.filter((d) => d.status === "answered");

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 bg-white min-h-dvh">
      <header className="pt-8 md:pt-12 pb-8 border-b border-[#E5E5E5]">
        <Link
          href="/"
          className="text-xs font-medium uppercase tracking-[0.08em] text-[#161616] underline underline-offset-4 hover:text-[#6B6B6B]"
          data-testid="link-back-home"
        >
          Board
        </Link>

        <div className="mt-6">
          <div className="flex items-baseline gap-3">
            <h1 className="font-editorial text-[40px] md:text-[52px] font-semibold text-[#161616] leading-none tracking-[-0.02em]">
              Barakah
            </h1>
            <span className="font-arabic text-xl md:text-2xl text-[#6B6B6B] leading-none" dir="rtl">
              الْحَمْدُ لِلَّهِ
            </span>
          </div>
          <p className="font-editorial italic text-lg text-[#6B6B6B] mt-4 max-w-md leading-relaxed">
            Every answer here was once a whisper. Return to this page when the waiting feels long.
          </p>
        </div>
      </header>

      <main className="mt-8">
        {answered.length === 0 ? (
          <div className="py-16 px-6 border border-[#E5E5E5] rounded-[4px]" data-testid="status-empty-barakah">
            <p className="font-editorial text-2xl font-medium text-[#161616]">
              Not yet written, not yet withheld.
            </p>
            <p className="text-sm text-[#6B6B6B] mt-2 max-w-sm">
              When Allah answers a dua, open it on the board and mark it answered. It will rest here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {answered.map((d, i) => (
                <AnsweredCard key={d.id} dua={d} i={i} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      <DeviceFooter />
    </div>
  );
}
