import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "./db";

type Db = PrismaClient | Prisma.TransactionClient;
import { nowInShop, parseDays, weekday } from "./time";

export const SLOT_STEP = 30;

type Busy = { start: number; end: number };

export function overlaps(a: Busy, b: Busy) {
  return a.start < b.end && b.start < a.end;
}

/** Все стартовые слоты барбера на дату с пометкой занятости. */
export async function getSlots(opts: {
  barberId: string;
  date: string;
  duration: number;
  excludeAppointmentId?: string;
  db?: Db;
}) {
  const db = opts.db ?? prisma;
  const barber = await db.barber.findUnique({ where: { id: opts.barberId } });
  if (!barber || !barber.active) return { working: false, slots: [] as { start: number; free: boolean }[] };
  if (!parseDays(barber.workDays).includes(weekday(opts.date))) return { working: false, slots: [] };

  const busy = await db.appointment.findMany({
    where: {
      barberId: opts.barberId,
      date: opts.date,
      status: { not: "CANCELLED" },
      ...(opts.excludeAppointmentId ? { id: { not: opts.excludeAppointmentId } } : {}),
    },
    select: { start: true, end: true },
  });

  const now = nowInShop();
  const slots: { start: number; free: boolean }[] = [];
  for (let s = barber.workStart; s + opts.duration <= barber.workEnd; s += SLOT_STEP) {
    const past = opts.date < now.date || (opts.date === now.date && s <= now.minutes + 15);
    const taken = busy.some((b) => overlaps(b, { start: s, end: s + opts.duration }));
    slots.push({ start: s, free: !past && !taken });
  }
  return { working: true, slots };
}

/** Проверка, что интервал свободен (используется перед созданием/переносом записи). */
export async function isIntervalFree(barberId: string, date: string, start: number, end: number, excludeId?: string) {
  const conflict = await prisma.appointment.findFirst({
    where: {
      barberId,
      date,
      status: { not: "CANCELLED" },
      start: { lt: end },
      end: { gt: start },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
  });
  return !conflict;
}
