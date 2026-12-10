export function DeviceFooter() {
  return (
    <footer className="mt-16 pb-24 pt-6 border-t border-[#E5E5E5] text-left" data-testid="text-footer-privacy">
      <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#161616]">
        Your duas stay on this device
      </p>
      <p className="mt-2 text-xs leading-relaxed text-[#6B6B6B] max-w-md">
        Nothing is uploaded or shared. Everything is stored locally in your browser.
      </p>
    </footer>
  );
}
