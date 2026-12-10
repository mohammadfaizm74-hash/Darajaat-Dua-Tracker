import { Lock } from "lucide-react";

export function DeviceFooter() {
  return (
    <footer className="mt-16 pb-28 px-6 text-center" data-testid="text-footer-privacy">
      <div className="gold-rule max-w-xs mx-auto mb-6" />
      <p className="flex items-center justify-center gap-2 text-sm text-[hsl(42_30%_72%)]">
        <Lock className="w-3.5 h-3.5 text-[hsl(42_62%_58%)]" />
        Your duas stay on this device.
      </p>
      <p className="mt-1.5 text-xs text-[hsl(42_15%_55%)] max-w-sm mx-auto">
        Nothing is uploaded or shared. Everything lives in this browser's local storage, between you and your Lord.
      </p>
    </footer>
  );
}
