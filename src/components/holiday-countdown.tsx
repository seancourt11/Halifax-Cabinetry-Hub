import { useEffect, useState } from "react";
import { SALE_ENDS_AT, SALE_ENDS_LABEL } from "@/data/holiday-certificates";

function remainingLabel(now: number) {
  const delta = Date.parse(SALE_ENDS_AT) - now;
  if (delta <= 0) return "This sale has ended.";
  const totalSeconds = Math.floor(delta / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${days} days, ${hours} hours, ${minutes} minutes, ${seconds} seconds remaining`;
}

export function HolidayCountdown() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="mt-8">
      <p className="text-base text-white/85">On sale until {SALE_ENDS_LABEL}.</p>
      <p
        className="mt-3 font-display text-3xl tabular-nums text-white sm:text-4xl"
        aria-hidden="true"
      >
        {now === null ? "Countdown uses Halifax time." : remainingLabel(now)}
      </p>
    </div>
  );
}
