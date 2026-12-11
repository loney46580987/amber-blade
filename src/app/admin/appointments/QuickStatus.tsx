"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setAppointmentStatus } from "@/actions/admin";

export function QuickStatus({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (s: string) => start(async () => { await setAppointmentStatus(id, s); router.refresh(); });
  if (status !== "PENDING") {
    return <button disabled={pending} onClick={() => run("PENDING")} className="btn-ghost btn-sm">Вернуть</button>;
  }
  return (
    <>
      <button disabled={pending} onClick={() => run("DONE")} className="btn-ghost btn-sm hover:border-emerald-400 hover:text-emerald-300">Завершить</button>
      <button disabled={pending} onClick={() => run("CANCELLED")} className="btn-ghost btn-sm hover:border-red-400 hover:text-red-300">Отменить</button>
    </>
  );
}
