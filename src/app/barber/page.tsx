import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { isValidDate, minToTime, nowInShop, parseDays, weekday } from "@/lib/time";
import { rub, telHref } from "@/lib/format";
import { DateNav } from "@/components/dash/DateNav";
import { StatusSwitch } from "./StatusSwitch";
import { PhoneIcon } from "@/components/Icons";

export const metadata = { title: "Мои записи" };

export default async function BarberHome({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const s = await requireRole("BARBER");
  const today = nowInShop().date;
  const sp = await searchParams;
  const date = isValidDate(sp.date) ? sp.date : today;

  const [barber, appts, upcoming] = await Promise.all([
    prisma.barber.findUnique({ where: { id: s.barberId! } }),
    prisma.appointment.findMany({ where: { barberId: s.barberId!, date }, include: { service: true }, orderBy: { start: "asc" } }),
    prisma.appointment.count({ where: { barberId: s.barberId!, status: "PENDING", date: { gte: today } } }),
  ]);
  const working = barber ? parseDays(barber.workDays).includes(weekday(date)) : false;
  const active = appts.filter((a) => a.status !== "CANCELLED");
  const revenue = appts.filter((a) => a.status === "DONE").reduce((t, a) => t + a.price, 0);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Кабинет барбера</p>
          <h1 className="mt-2 font-display text-3xl uppercase sm:text-4xl">Мои записи</h1>
        </div>
        <DateNav date={date} today={today} />
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <Stat label="Записей" value={String(active.length)} />
        <Stat label="Выручка" value={rub(revenue)} />
        <Stat label="Впереди" value={String(upcoming)} />
      </div>

      <div className="mt-6 space-y-3">
        {!working && <p className="card p-4 text-sm text-cream-dim">По графику этот день — выходной.</p>}
        {appts.length === 0 ? (
          <div className="card grid place-items-center p-12 text-center text-cream-dim">На этот день записей нет</div>
        ) : (
          appts.map((a) => (
            <article key={a.id} className={`card flex flex-col gap-4 p-4 transition sm:flex-row sm:items-center sm:p-5 ${a.status === "CANCELLED" ? "opacity-50" : ""}`}>
              <div className="flex items-center gap-4 sm:w-40 sm:shrink-0 sm:flex-col sm:items-start sm:gap-0">
                <div className="font-display text-3xl tabular-nums text-gold">{minToTime(a.start)}</div>
                <div className="text-sm tabular-nums text-cream-mute">до {minToTime(a.end)}</div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-lg font-semibold">{a.clientName}</div>
                <a href={telHref(a.clientPhone)} className="inline-flex items-center gap-1.5 text-sm tabular-nums text-cream-dim hover:text-gold">
                  <PhoneIcon className="h-3.5 w-3.5" /> {a.clientPhone}
                </a>
                <div className="mt-1 text-sm">{a.service.name} · <span className="text-gold">{rub(a.price)}</span></div>
                {a.comment && <p className="mt-2 rounded-lg bg-ink/60 px-3 py-2 text-sm italic text-cream-dim">«{a.comment}»</p>}
              </div>
              <StatusSwitch id={a.id} status={a.status} />
            </article>
          ))
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-3 sm:p-5">
      <div className="text-[11px] uppercase tracking-wider text-cream-mute sm:text-xs">{label}</div>
      <div className="mt-1 font-display text-xl tabular-nums sm:text-3xl">{value}</div>
    </div>
  );
}
