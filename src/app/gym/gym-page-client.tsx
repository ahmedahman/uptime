"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getDayView, type DayView } from "@/features/gym/lib/get-day-view";
import { todayIso, formatDisplayDate } from "@/lib/utils/date";
import { DayReveal } from "@/components/motion/day-reveal";
import { DaySwitcher } from "@/components/gym/day-switcher";
import { DaySections } from "@/components/gym/day-sections";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants/routes";

export function GymPageClient() {
  // The selected day lives in state, not the URL: a restored tab or saved shortcut
  // must open on today, not on whichever day was last tapped.
  const [date, setDate] = useState<string | null>(null);
  const [view, setView] = useState<DayView | null>(null);

  // Select today on mount, and again when the app is brought back on a new day.
  // The clock is client-only, so it can't be read during the server render.
  useEffect(() => {
    let seenToday = "";
    function syncToday() {
      const now = todayIso();
      if (now === seenToday) return;
      seenToday = now;
      setDate(now);
    }
    function handleVisibility() {
      if (document.visibilityState === "visible") syncToday();
    }

    syncToday();
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pageshow", syncToday);
    window.addEventListener("focus", syncToday);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pageshow", syncToday);
      window.removeEventListener("focus", syncToday);
    };
  }, []);

  // Reads localStorage, which only exists client-side — computed after mount
  // rather than during render to avoid a server/client hydration mismatch. Not a
  // sync loop: this is a one-time read of an external, non-reactive source, not
  // state derived from props/state that belongs in render.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (date) setView(getDayView(date));
  }, [date]);

  if (!date) return null;

  const today = todayIso();

  return (
    <div>
      <DaySwitcher date={date} onSelect={setDate} />

      {date !== today && (
        <Button className="mt-3 w-full" variant="secondary" onClick={() => setDate(today)}>
          Back to today
        </Button>
      )}

      {/* Until the new day has loaded, `view` still holds the previous one. */}
      {view?.date === date && (
        <div className="mt-6" key={view.date}>
          <DayReveal dayName={view.dayName} displayDate={formatDisplayDate(view.date)}>
            <DaySections view={view} />
          </DayReveal>

          {view.type === "LIFT" && view.exercises.length > 0 && (
            <p className="mt-6 text-center text-xs text-app-muted">
              Track progress:{" "}
              {view.exercises.map((e, i) => (
                <span key={e.id}>
                  <Link href={ROUTES.gymProgress(e.id)} className="text-accent-primary underline">
                    {e.name}
                  </Link>
                  {i < view.exercises.length - 1 && ", "}
                </span>
              ))}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
