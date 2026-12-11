"use client";
import { useOptimistic, useTransition } from "react";
import { barberSetStatus } from "@/actions/barber";
import { STATUS_LABEL } from "@/lib/format";

const OPTS = [
  { v: "PENDING", cls: "bg-gold text-ink" },
  { v: "DONE", cls: "bg-emerald-500 text-ink" },
  { v: "CANCELLED", cls: "bg-red-500/80 text-cream" },
];

export function StatusSwitch({ id, status }: { id: string; status: string }) {
  const [pending, start] = useTransition();
  const [value, setValue] = useOptimistic(status);
  return (
    <div className={`grid grid-cols-3 gap-1 rounded-xl border border-line bg-ink p-1 sm:w-[330px] ${pending ? "opacity-70" : ""}`}>
      {OPTS.map((o) => (
        <button
          key={o.v}
          type="button"
          onClick={() =>
            start(async () => {
              setValue(o.v);
              await barberSetStatus(id, o.v);
            })
          }
          className={`min-h-[40px] rounded-lg px-2 text-xs font-semibold transition active:scale-95 ${value === o.v ? o.cls : "text-cream-dim hover:bg-line/60"}`}
        >
          {STATUS_LABEL[o.v]}
        </button>
      ))}
    </div>
  );
}
