import { prisma } from "@/lib/db";
import { addDays, isValidDate, minToTime, nowInShop, parseDays, weekday } from "@/lib/time";
import { rub } from "@/lib/format";
import { DateNav } from "@/components/dash/DateNav";
import { EditButton } from "@/components/dash/AppointmentEditor";
import { Avatar } from "@/components/Avatar";

export const metadata = { title: "Сводка" };

const PX = 1.3; // пикселей на минуту

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const now = nowInShop();
  const today = now.date;
  const sp = await searchParams;
  const date = isValidDate(sp.date) ? sp.date : today;
  const month = today.slice(0, 7);

  const [barbers, dayAppts, todayCount, pendingUpcoming, monthDone, weekCount, newCount] = await Promise.all([
    prisma.barber.findMany({ where: { active: true }, orderBy: [{ sort: "asc" }, { createdAt: "asc" }] }),
    prisma.appointment.findMany({ where: { date }, include: { service: true } }),
    prisma.appointment.count({ where: { date: today, status: { not: "CANCELLED" } } }),
    prisma.appointment.count({ where: { status: "PENDING", date: { gte: today } } }),
    prisma.appointment.aggregate({ _sum: { price: true }, _count: true, where: { status: "DONE", date: { startsWith: month } } }),
    prisma.appointment.count({ where: { status: { not: "CANCELLED" }, date: { gte: today, lte: addDays(today, 6) } } }),
    prisma.appointment.count({ where: { createdAt: { gte: new Date(Date.now() - 864e5) } } }),
  ]);

  const from = Math.floor(Math.min(...barbers.map((b) => b.workStart), 600) / 60) * 60;
  const to = Math.ceil(Math.max(...barbers.map((b) => b.workEnd), 1200) / 60) * 60;
  const hours = Array.from({ length: (to - from) / 60 + 1 }, (_, i) => from + i * 60);
  const showNow = date === today && now.minutes >= from && now.minutes <= to;

  return (
    <div>
      <p className="eyebrow">Администратор</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-3xl uppercase sm:text-4xl">Сводка</h1>
        <EditButton className="btn-gold btn-sm" appt={{ date }}>+ Новая запись</EditButton>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Сегодня записей" value={todayCount} />
        <Stat label="Ожидают визита" value={pendingUpcoming} hint="все будущие" />
        <Stat label="На 7 дней" value={weekCount} hint={`+${newCount} новых за сутки`} />
        <Stat label="Выручка за месяц" value={rub(monthDone._sum.price ?? 0)} hint={`${monthDone._count} визитов`} />
      </div>

      <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-display text-2xl uppercase">Расписание</h2>
        <DateNav date={date} today={today} />
      </div>

      {barbers.length === 0 ? (
        <div className="card mt-4 p-10 text-center text-cream-dim">Добавьте барберов, чтобы увидеть расписание</div>
      ) : (
        <div className="card mt-4 overflow-x-auto">
          <div className="flex min-w-max pb-4 lg:min-w-0">
            {/* шкала времени */}
            <div className="sticky left-0 z-20 w-14 shrink-0 border-r border-line/60 bg-card">
              <div className="h-16 border-b border-line/60" />
              <div className="relative" style={{ height: (to - from) * PX }}>
                {hours.map((h) => (
                  <span key={h} className="absolute right-2 -translate-y-1/2 text-[11px] tabular-nums text-cream-mute" style={{ top: (h - from) * PX }}>{minToTime(h)}</span>
                ))}
              </div>
            </div>

            {barbers.map((b) => {
              const off = !parseDays(b.workDays).includes(weekday(date));
              const list = dayAppts.filter((a) => a.barberId === b.id).sort((x, y) => x.start - y.start);
              const cells = [];
              if (!off) for (let m = b.workStart; m < b.workEnd; m += 30) cells.push(m);
              return (
                <div key={b.id} className="w-[220px] shrink-0 border-r lg:w-auto lg:min-w-[220px] lg:flex-1 border-line/60 last:border-r-0 sm:w-[260px]">
                  <div className="flex h-16 items-center gap-3 border-b border-line/60 px-3">
                    <Avatar compact name={b.name} className="h-9 w-9 shrink-0 rounded-lg text-sm" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold">{b.name}</div>
                      <div className="text-xs text-cream-mute">{off ? "Выходной" : `${minToTime(b.workStart)}–${minToTime(b.workEnd)} · ${list.filter((a) => a.status !== "CANCELLED").length} зап.`}</div>
                    </div>
                  </div>
                  <div className="relative" style={{ height: (to - from) * PX }}>
                    {hours.map((h) => <div key={h} className="absolute inset-x-0 border-t border-line/40" style={{ top: (h - from) * PX }} />)}
                    {off ? (
                      <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,transparent_0_10px,rgba(255,255,255,.025)_10px_20px)]" />
                    ) : (
                      <>
                        <div className="absolute inset-x-0 bg-ink/50" style={{ top: 0, height: (b.workStart - from) * PX }} />
                        <div className="absolute inset-x-0 bottom-0 bg-ink/50" style={{ top: (b.workEnd - from) * PX }} />
                        {cells.map((m) => (
                          <EditButton
                            key={m}
                            appt={{ barberId: b.id, date, start: m }}
                            style={{ top: (m - from) * PX, height: 30 * PX }}
                            className="absolute inset-x-1 rounded-md px-2 text-left text-[11px] text-transparent transition hover:bg-gold/10 hover:text-gold"
                          >
                            + {minToTime(m)}
                          </EditButton>
                        ))}
                      </>
                    )}
                    {list.map((a) => (
                      <EditButton
                        key={a.id}
                        appt={{ id: a.id, barberId: a.barberId, serviceId: a.serviceId, date: a.date, start: a.start, clientName: a.clientName, clientPhone: a.clientPhone, comment: a.comment ?? "", status: a.status }}
                        style={{ top: (a.start - from) * PX + 1, height: (a.end - a.start) * PX - 2 }}
                        className={`absolute inset-x-1.5 z-10 overflow-hidden rounded-lg border px-2.5 py-1.5 text-left text-xs transition hover:z-20 hover:shadow-glow active:scale-[0.98] ${
                          a.status === "CANCELLED" ? "border-red-500/20 bg-red-500/5 text-cream-mute line-through" : a.status === "DONE" ? "border-emerald-500/30 bg-emerald-500/10" : "border-gold/50 bg-gold/15"
                        }`}
                      >
                        <span className="font-semibold tabular-nums">{minToTime(a.start)}–{minToTime(a.end)}</span>{" "}
                        <span className="font-medium">{a.clientName}</span>
                        <span className="block truncate text-cream-dim">{a.service.name}</span>
                      </EditButton>
                    ))}
                    {showNow && <div className="absolute inset-x-0 z-30 h-0.5 bg-red-400" style={{ top: (now.minutes - from) * PX }} />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      <p className="mt-3 text-xs text-cream-mute">Нажмите на свободную ячейку, чтобы создать запись, или на запись — чтобы перенести, отменить или изменить её.</p>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: number | string; hint?: string }) {
  return (
    <div className="card p-4 sm:p-5">
      <div className="text-xs uppercase tracking-wider text-cream-mute">{label}</div>
      <div className="mt-1 font-display text-2xl tabular-nums sm:text-3xl">{value}</div>
      {hint && <div className="mt-1 text-xs text-cream-dim">{hint}</div>}
    </div>
  );
}
