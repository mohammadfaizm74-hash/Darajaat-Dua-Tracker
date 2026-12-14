import { useState } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { actions, categoryColor, useStore, type Dua } from "@/lib/store";
import { DeviceFooter } from "@/components/device-footer";

function formatAnsweredDate(dua: Dua): string {
  const raw = dua.answeredAt || dua.lastMadeAt || dua.createdAt;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function AnsweredRow({ dua }: { dua: Dua }) {
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(dua.answeredNote ?? "");
  const [confirm, setConfirm] = useState(false);

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="relative py-6 pl-5"
      data-testid={`card-answered-${dua.id}`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-[6px]"
        style={{ backgroundColor: categoryColor(dua.category) }}
      />
      <div className="flex items-baseline justify-between gap-6">
        <p className="font-editorial text-xl md:text-2xl font-medium leading-[1.35] text-[#161616]">
          {dua.text}
        </p>
        <span className="text-xs tabular-nums text-[#6B6B6B] shrink-0" data-testid={`text-date-${dua.id}`}>
          {formatAnsweredDate(dua)}
        </span>
      </div>

      {editing ? (
        <div className="mt-3">
          <textarea
            autoFocus
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className="w-full resize-none bg-white border border-[#D4D4D4] focus:border-[#161616] rounded-[4px] p-3 outline-none text-sm text-[#161616] placeholder:text-[#6B6B6B]"
            placeholder="How was it answered?"
            data-testid={`input-note-${dua.id}`}
          />
          <div className="flex items-center gap-4 mt-3">
            <button
              type="button"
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
              type="button"
              onClick={() => {
                setNote(dua.answeredNote ?? "");
                setEditing(false);
              }}
              className="text-xs text-[#6B6B6B] underline underline-offset-4 hover:text-[#161616]"
              data-testid={`button-cancel-note-${dua.id}`}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : dua.answeredNote ? (
        <p className="mt-2 text-sm leading-relaxed text-[#6B6B6B]" data-testid={`text-note-${dua.id}`}>
          {dua.answeredNote}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 mt-2 text-xs text-[#6B6B6B]">
        {confirm ? (
          <>
            <span className="font-medium text-[#161616] mr-auto">
              Delete this dua? This can&apos;t be undone.
            </span>
            <button
              type="button"
              onClick={() => setConfirm(false)}
              className="min-h-[44px] inline-flex items-center underline underline-offset-4 hover:text-[#161616]"
              data-testid={`button-cancel-delete-${dua.id}`}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => actions.remove(dua.id)}
              className="min-h-[44px] rounded-[4px] bg-[#161616] text-white px-4 py-2 text-xs font-medium uppercase tracking-[0.08em]"
              data-testid={`button-confirm-delete-${dua.id}`}
            >
              Delete
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => actions.reactivate(dua.id)}
              className="min-h-[44px] inline-flex items-center text-[#161616] underline underline-offset-4 hover:text-[#6B6B6B]"
              data-testid={`button-reactivate-${dua.id}`}
            >
              Undo
            </button>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="min-h-[44px] inline-flex items-center underline underline-offset-4 hover:text-[#161616]"
              data-testid={`button-edit-note-${dua.id}`}
            >
              {dua.answeredNote ? "Edit note" : "Add note"}
            </button>
            <button
              type="button"
              onClick={() => setConfirm(true)}
              className="ml-auto min-h-[44px] inline-flex items-center underline underline-offset-4 hover:text-[#C23B20]"
              data-testid={`button-delete-${dua.id}`}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </motion.li>
  );
}

export default function Barakah() {
  const { duas } = useStore();
  const answered = duas
    .filter((d) => d.status === "answered")
    .sort(
      (a, b) =>
        new Date(b.answeredAt || b.lastMadeAt || b.createdAt).getTime() -
        new Date(a.answeredAt || a.lastMadeAt || a.createdAt).getTime(),
    );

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
          <span
            aria-current="page"
            className="min-h-[44px] inline-flex items-center text-xs font-medium uppercase tracking-[0.08em] text-[#161616] underline underline-offset-4 decoration-2"
          >
            Barakah
          </span>
          <Link
            href="/reflect"
            className="min-h-[44px] inline-flex items-center text-xs font-medium uppercase tracking-[0.08em] text-[#6B6B6B] hover:text-[#161616]"
            data-testid="link-reflect"
          >
            Reflect
          </Link>
          <Link
            href="/week"
            className="min-h-[44px] inline-flex items-center text-xs font-medium uppercase tracking-[0.08em] text-[#6B6B6B] hover:text-[#161616]"
            data-testid="link-week"
          >
            Week
          </Link>
        </nav>

        <div className="mt-6">
          <div className="flex items-baseline gap-3">
            <h1 className="font-editorial text-[40px] md:text-[52px] font-semibold text-[#161616] leading-none tracking-[-0.02em]">
              Barakah
            </h1>
            <span className="font-arabic text-xl md:text-2xl text-[#6B6B6B]" dir="rtl">
              الْحَمْدُ لِلَّهِ
            </span>
          </div>
          <p className="mt-4 text-xs font-medium uppercase tracking-[0.08em] text-[#161616]" data-testid="text-answered-count">
            {answered.length} {answered.length === 1 ? "dua" : "duas"} answered
          </p>
          <p className="font-editorial italic text-base text-[#6B6B6B] mt-2 max-w-md leading-relaxed">
            Every answer here was once a whisper. Return to this page when the waiting feels long.
          </p>
        </div>
      </header>

      <main className="mt-2">
        {answered.length === 0 ? (
          <div className="py-16" data-testid="status-empty-barakah">
            <p className="font-editorial text-2xl font-medium text-[#161616]">
              Not yet written, not yet withheld.
            </p>
            <p className="text-sm text-[#6B6B6B] mt-2 max-w-sm">
              When Allah answers a dua, choose "Mark as answered" on any tile. It will rest here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#E5E5E5]">
            <AnimatePresence initial={false}>
              {answered.map((d) => (
                <AnsweredRow key={d.id} dua={d} />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </main>

      <DeviceFooter />
    </div>
  );
}
