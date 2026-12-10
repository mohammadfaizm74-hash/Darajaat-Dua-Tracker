import { actions, exportDuasJson, useStore } from "@/lib/store";

export function DeviceFooter() {
  const { dayOffset } = useStore();

  return (
    <footer
      className="mt-8 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-6 border-t border-[#E5E5E5] text-left"
      data-testid="text-footer-privacy"
    >
      <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#161616]">
        Your duas stay on this device
      </p>
      <p className="mt-2 text-xs leading-relaxed text-[#6B6B6B] max-w-md">
        Nothing is uploaded or shared. Everything is stored locally in your browser.
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-[#6B6B6B]">
        <button
          type="button"
          onClick={() => exportDuasJson()}
          className="min-h-[44px] inline-flex items-center text-[#161616] underline underline-offset-4 hover:text-[#6B6B6B] transition-colors"
          data-testid="button-export-json"
        >
          Export JSON
        </button>
        <button
          type="button"
          onClick={() => actions.skipDay()}
          className="min-h-[44px] inline-flex items-center underline underline-offset-4 hover:text-[#161616] transition-colors"
          data-testid="button-skip-day"
        >
          Skip a day (demo){dayOffset > 0 ? ` (+${dayOffset}d)` : ""}
        </button>
        <button
          type="button"
          onClick={() => actions.resetDay()}
          className="min-h-[44px] inline-flex items-center underline underline-offset-4 hover:text-[#161616] transition-colors"
          data-testid="button-reset-day"
        >
          Reset to today
        </button>
      </div>
    </footer>
  );
}
