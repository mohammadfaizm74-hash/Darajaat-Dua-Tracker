import { useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import {
  actions,
  exportDuasJson,
  parseImportJson,
  useStore,
  type ParseBackupResult,
} from "@/lib/store";
import { ImportSheet } from "@/components/import-sheet";
import { InstallSheet } from "@/components/install-sheet";
import { promptPWAInstall, usePWAInstall } from "@/lib/pwa-install";

export function DeviceFooter() {
  const { dayOffset } = useStore();
  const { deferredPrompt, isStandalone, isInstalled } = usePWAInstall();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [installSheetOpen, setInstallSheetOpen] = useState(false);
  const [pendingImport, setPendingImport] = useState<{
    fileName: string;
    result: ParseBackupResult;
  } | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      setPendingImport({
        fileName: file.name,
        result: parseImportJson(text),
      });
    } catch {
      setPendingImport({
        fileName: file.name,
        result: { ok: false, error: "Could not read the selected file." },
      });
    }
  };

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

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleFileChange}
        className="hidden"
        data-testid="input-import-file"
      />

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
          onClick={() => fileInputRef.current?.click()}
          className="min-h-[44px] inline-flex items-center text-[#161616] underline underline-offset-4 hover:text-[#6B6B6B] transition-colors"
          data-testid="button-import-json"
        >
          Import JSON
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
        <button
          type="button"
          onClick={() => actions.openOnboarding()}
          className="min-h-[44px] inline-flex items-center underline underline-offset-4 hover:text-[#161616] transition-colors"
          data-testid="button-how-it-works"
        >
          How it works
        </button>
        {!isStandalone && !isInstalled && (
          <button
            type="button"
            onClick={async () => {
              if (deferredPrompt) {
                await promptPWAInstall();
                return;
              }
              setInstallSheetOpen(true);
            }}
            className="min-h-[44px] inline-flex items-center underline underline-offset-4 hover:text-[#161616] transition-colors"
            data-testid="button-footer-install"
          >
            Install the app
          </button>
        )}
      </div>

      <AnimatePresence>
        {pendingImport && (
          <ImportSheet
            fileName={pendingImport.fileName}
            result={pendingImport.result}
            onChooseAnother={() => fileInputRef.current?.click()}
            onClose={() => setPendingImport(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {installSheetOpen && <InstallSheet onClose={() => setInstallSheetOpen(false)} />}
      </AnimatePresence>
    </footer>
  );
}
