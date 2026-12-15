import { Link } from "wouter";
import {
  daysUntilStartOfDay,
  getAppNow,
  useStore,
} from "@/lib/store";
import { cn } from "@/lib/utils";

export type AppTab = "board" | "barakah" | "reflect" | "week";

function formatRamadanLine(ramadanStart: string, appNow: number): string {
  const daysUntil = daysUntilStartOfDay(ramadanStart, appNow);
  const nowDate = new Date(appNow);
  const localHour = nowDate.getHours();
  const dayNumber = -daysUntil + 1;
  const nightNumber = localHour >= 18 ? dayNumber + 1 : dayNumber;

  if (daysUntil > 1) {
    return `Ramadan begins in ${daysUntil} days`;
  }
  if (daysUntil === 1) {
    return "Ramadan begins tomorrow";
  }
  if (daysUntil === 0) {
    return "Ramadan begins today";
  }
  if (dayNumber > 30 || nightNumber > 30) {
    return "Ramadan has ended. Keep asking.";
  }
  if (nightNumber >= 21) {
    const isOddNight = nightNumber % 2 === 1;
    const secondary = isOddNight
      ? "Tonight is an odd night. Seek Laylatul Qadr."
      : "Seek it in the odd nights.";
    return `The last ten nights — ${secondary}`;
  }
  return `Day ${dayNumber} of Ramadan`;
}

export function AppHeader({ active }: { active: AppTab }) {
  const { duas, dayOffset, ramadanStart } = useStore();
  const appNow = getAppNow(dayOffset);
  const ramadanLine = formatRamadanLine(ramadanStart, appNow);
  const isFriday = new Date(appNow).getDay() === 5;
  const answeredCount = duas.filter((d) => d.status === "answered").length;

  const tabs: { id: AppTab; href: string; label: string; testId: string }[] = [
    { id: "board", href: "/", label: "Board", testId: "link-board" },
    { id: "barakah", href: "/barakah", label: `Barakah (${answeredCount})`, testId: "link-barakah" },
    { id: "reflect", href: "/reflect", label: "Reflect", testId: "link-reflect" },
    { id: "week", href: "/week", label: "Week", testId: "link-week" },
  ];

  return (
    <header className="pt-6 md:pt-8">
      <div className="flex items-baseline gap-2.5 min-w-0">
        <h1 className="font-editorial text-[32px] md:text-[42px] font-semibold text-[#161616] leading-none tracking-[-0.02em]">
          Darajaat
        </h1>
        <span className="font-arabic text-base md:text-xl text-[#6B6B6B] pt-0" dir="rtl">
          درجات
        </span>
      </div>

      <div className="mt-1 space-y-1 text-xs text-[#6B6B6B]" data-testid="section-ramadan-banner">
        <p className="truncate" data-testid="text-ramadan-countdown" title={ramadanLine}>
          {ramadanLine}
        </p>
        {isFriday && (
          <p className="truncate" data-testid="text-friday-note">
            It&apos;s Friday, a day of acceptance.
          </p>
        )}
      </div>

      <nav
        aria-label="Primary navigation"
        className="mt-4 flex items-center justify-between gap-2 border-b border-[#E5E5E5]"
      >
        {tabs.map((tab) => {
          const isCurrent = tab.id === active;
          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={isCurrent ? "page" : undefined}
              data-testid={tab.testId}
              className={cn(
                "min-h-[44px] inline-flex items-center text-sm whitespace-nowrap transition-colors",
                isCurrent
                  ? "text-[#161616] underline underline-offset-4 decoration-2"
                  : "text-[#6B6B6B] hover:text-[#161616]",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
