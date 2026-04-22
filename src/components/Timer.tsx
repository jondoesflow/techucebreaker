import { useEffect, useState } from "react";
import type { Timestamp } from "firebase/firestore";

export default function Timer({
  startedAt,
  durationSec,
  onExpire,
}: {
  startedAt: Timestamp | null;
  durationSec: number;
  onExpire?: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, []);

  const startMs = startedAt ? startedAt.toMillis() : now;
  const elapsedSec = Math.max(0, (now - startMs) / 1000);
  const remaining = Math.max(0, durationSec - elapsedSec);
  const pct = Math.max(0, Math.min(100, (remaining / durationSec) * 100));

  useEffect(() => {
    if (remaining <= 0 && onExpire) onExpire();
  }, [remaining, onExpire]);

  return (
    <div className="w-full">
      <div className="mb-1 flex justify-between text-sm font-semibold text-slate-600">
        <span>Time</span>
        <span>{Math.ceil(remaining)}s</span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full bg-choice-blue transition-[width] duration-200 ease-linear"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
