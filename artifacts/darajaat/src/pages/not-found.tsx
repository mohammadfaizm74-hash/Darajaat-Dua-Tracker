import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-dvh w-full flex items-center justify-center bg-white px-6">
      <div className="max-w-sm w-full">
        <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#6B6B6B]">404</p>
        <h1 className="font-editorial text-3xl font-semibold text-[#161616] mt-2">
          Page not found
        </h1>
        <p className="text-sm text-[#6B6B6B] mt-2">
          The page you are looking for does not exist.
        </p>
        <Link
          href="/"
          className="inline-block mt-6 text-sm text-[#161616] underline underline-offset-4 hover:text-[#6B6B6B]"
        >
          Return to Darajaat
        </Link>
      </div>
    </div>
  );
}
