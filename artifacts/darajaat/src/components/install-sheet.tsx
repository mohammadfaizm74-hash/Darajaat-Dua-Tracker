import { useEffect } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { promptPWAInstall, usePWAInstall } from "@/lib/pwa-install";

export function InstallSheet({ onClose }: { onClose: () => void }) {
  const { deferredPrompt, isIOSSafari, isMacSafari } = usePWAInstall();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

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
        aria-labelledby="install-sheet-title"
        data-testid="dialog-install-sheet"
      >
        <div className="flex items-center justify-between gap-4">
          <h2
            id="install-sheet-title"
            className="font-editorial text-2xl font-semibold text-[#161616] leading-tight"
          >
            Install Darajaat
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] -mr-2 inline-flex items-center justify-center text-[#161616] hover:text-[#6B6B6B]"
            aria-label="Close"
            data-testid="button-close-install-sheet"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {deferredPrompt ? (
          <>
            <p className="mt-3 text-sm text-[#6B6B6B] leading-relaxed">
              Add Darajaat to your home screen to open it full screen and offline. Your duas stay on
              this device.
            </p>
            <div className="mt-6 flex items-center gap-6">
              <button
                type="button"
                onClick={async () => {
                  await promptPWAInstall();
                  onClose();
                }}
                className="min-h-[44px] rounded-[4px] bg-[#161616] text-white px-5 py-3 text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#2C2C2C] transition-colors"
                data-testid="button-install-sheet-confirm"
              >
                Install
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-2 text-sm text-[#6B6B6B] underline underline-offset-4 hover:text-[#161616]"
                data-testid="button-install-sheet-cancel"
              >
                Close
              </button>
            </div>
          </>
        ) : isIOSSafari ? (
          <>
            <ol className="mt-3 space-y-2 text-sm text-[#6B6B6B] leading-relaxed list-decimal list-inside">
              <li>Tap the Share button in Safari&apos;s toolbar.</li>
              <li>Scroll down and tap Add to Home Screen.</li>
            </ol>
            <p className="mt-3 text-xs text-[#6B6B6B] leading-relaxed">
              Once added, Darajaat opens full screen and works offline.
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-[4px] bg-[#161616] text-white px-5 py-3 text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#2C2C2C] transition-colors"
                data-testid="button-install-sheet-got-it"
              >
                Got it
              </button>
            </div>
          </>
        ) : isMacSafari ? (
          <>
            <p className="mt-3 text-sm text-[#6B6B6B] leading-relaxed">
              In Safari, open the File menu and choose Add to Dock, or click Share and choose Add
              to Dock.
            </p>
            <p className="mt-3 text-xs text-[#6B6B6B] leading-relaxed">
              Once added, Darajaat opens in its own window and works offline.
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-[4px] bg-[#161616] text-white px-5 py-3 text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#2C2C2C] transition-colors"
                data-testid="button-install-sheet-got-it"
              >
                Got it
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="mt-3 text-sm text-[#6B6B6B] leading-relaxed">
              Open the install icon in your browser&apos;s address bar, or open your browser menu
              and choose &ldquo;Install Darajaat&rdquo; or &ldquo;Add to Home screen&rdquo;.
            </p>
            <p className="mt-3 text-xs text-[#6B6B6B] leading-relaxed">
              Once added, Darajaat opens in its own window and works offline.
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-[4px] bg-[#161616] text-white px-5 py-3 text-xs font-medium uppercase tracking-[0.08em] hover:bg-[#2C2C2C] transition-colors"
                data-testid="button-install-sheet-got-it"
              >
                Got it
              </button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}
