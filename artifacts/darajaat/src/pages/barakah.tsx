import { useState } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { actions, categoryColor, useStore, type Dua } from "@/lib/store";
import { getName } from "@/lib/names";
import { DeviceFooter } from "@/components/device-footer";

function AnsweredCard({ dua, i }: { dua: Dua; i: number }) {
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(dua.answeredNote ?? "");
  const [confirm, setConfirm] = useState(false);
  const color = categoryColor(dua.category);
  const name = getName(dua.allahNameId);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.5, delay: i * 0.06 }}
      className="parchment relative rounded-[1.6rem] p-5 md:p-6 overflow-hidden"
      data-testid={`card-answered-${dua.id}`}
    >
      <span className="absolute left-0 top-0 bottom-0 w-1.5" style={{ background: color }} />
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-[0.2em]" style={{ color }}>{dua.category}</span>
        {name && <span className="font-arabic text-lg" style={{ color }} dir="rtl">{name.arabic}</span>}
      </div>
      <p className="font-display text-xl md:text-2xl leading-snug mt-2">{dua.text}</p>

      <div className="mt-4 rounded-2xl bg-[hsl(42_55%_86%/0.7)] px-4 py-3">
        <p className="text-[10px] uppercase tracking-[0.2em] text-[hsl(42_55%_32%)] mb-1">How Allah answered it</p>
        {editing ? (
          <div>
            <textarea autoFocus value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="w-full resize-none bg-transparent outline-none font-display italic text-lg" placeholder="Write it down so you remember..." data-testid={`input-note-${dua.id}`} />
            <div className="flex justify-end gap-2">
              <button onClick={() => { setNote(dua.answeredNote ?? ""); setEditing(false); }} className="text-sm px-3 py-1 opacity-70" data-testid={`button-cancel-note-${dua.id}`}>Cancel</button>
              <button onClick={() => { actions.update(dua.id, { answeredNote: note.trim() }); setEditing(false); }} className="text-sm px-4 py-1 rounded-full bg-[hsl(158_45%_14%)] text-[hsl(42_50%_90%)]" data-testid={`button-save-note-${dua.id}`}>Save</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setEditing(true)} className="w-full text-left font-display italic text-lg leading-snug" data-testid={`text-note-${dua.id}`}>
            {dua.answeredNote ? dua.answeredNote : <span className="opacity-50">Tap to remember how it was answered...</span>}
          </button>
        )}
      </div>

      <div className="flex items-center gap-1 mt-3 -mb-1 text-sm">
        {confirm ? (
          <>
            <span className="opacity-70 mr-auto">Delete permanently?</span>
            <button onClick={() => setConfirm(false)} className="px-3 py-1.5 rounded-full hover:bg-black/5" data-testid={`button-cancel-delete-${dua.id}`}>Keep</button>
            <button onClick={() => actions.remove(dua.id)} className="px-3 py-1.5 rounded-full bg-[hsl(4_50%_45%)] text-[hsl(42_50%_95%)]" data-testid={`button-confirm-delete-${dua.id}`}>Delete</button>
          </>
        ) : (
          <>
            <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-black/5" data-testid={`button-edit-note-${dua.id}`}><Pencil className="w-3.5 h-3.5" /> Note</button>
            <button onClick={() => actions.reactivate(dua.id)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-black/5" data-testid={`button-reactivate-${dua.id}`}><RotateCcw className="w-3.5 h-3.5" /> Back to active</button>
            <button onClick={() => setConfirm(true)} className="ml-auto p-2 rounded-full hover:bg-black/5 text-[hsl(4_45%_45%)]" aria-label="Delete" data-testid={`button-delete-${dua.id}`}><Trash2 className="w-4 h-4" /></button>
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
    <div className="max-w-2xl mx-auto px-4 md:px-8">
      <header className="pt-6 md:pt-10 pb-8">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-[hsl(42_30%_72%)] hover:text-[hsl(42_50%_88%)]" data-testid="link-back-home">
          <ArrowLeft className="w-4 h-4" /> Board
        </Link>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="text-center mt-8">
          <p className="font-arabic text-4xl text-[hsl(42_62%_60%)]" dir="rtl">الْحَمْدُ لِلَّهِ</p>
          <h1 className="font-display text-5xl md:text-6xl text-[hsl(42_45%_90%)] mt-2">Barakah</h1>
          <p className="font-display italic text-lg text-[hsl(42_20%_68%)] mt-3 max-w-sm mx-auto">
            Every answer here was once a whisper. Return to this page when the waiting feels long.
          </p>
        </motion.div>
      </header>

      {answered.length === 0 ? (
        <div className="text-center py-16 rounded-[2rem] border border-dashed border-[hsl(42_62%_58%/0.3)]" data-testid="status-empty-barakah">
          <p className="font-display text-2xl text-[hsl(42_40%_85%)]">Not yet written, not yet withheld.</p>
          <p className="text-sm text-[hsl(42_15%_58%)] mt-2 max-w-xs mx-auto">When Allah answers a dua, open it on the board and mark it answered. It will rest here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {answered.map((d, i) => <AnsweredCard key={d.id} dua={d} i={i} />)}
          </AnimatePresence>
        </div>
      )}

      <DeviceFooter />
    </div>
  );
}
