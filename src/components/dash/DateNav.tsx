"use client";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { addDays, formatDateLong } from "@/lib/time";
import { ArrowLeft, ArrowRight } from "../Icons";

export function DateNav({ date, today }: { date: string; today: string }) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const go = (d: string) => {
    const p = new URLSearchParams(sp);
    p.set("date", d);
    router.push(`${path}?${p}`);
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button className="btn-ghost btn-sm px-3" onClick={() => go(addDays(date, -1))} aria-label="Предыдущий день"><ArrowLeft className="h-4 w-4" /></button>
      <input type="date" value={date} onChange={(e) => e.target.value && go(e.target.value)} className="input min-h-[40px] w-auto py-1 text-sm [color-scheme:dark]" />
      <button className="btn-ghost btn-sm px-3" onClick={() => go(addDays(date, 1))} aria-label="Следующий день"><ArrowRight className="h-4 w-4" /></button>
      {date !== today && <button className="btn-ghost btn-sm" onClick={() => go(today)}>Сегодня</button>}
      <span className="ml-1 text-sm text-cream-dim first-letter:uppercase">{formatDateLong(date)}</span>
    </div>
  );
}
