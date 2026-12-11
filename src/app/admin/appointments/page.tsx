import Link from "next/link";
import { prisma } from "@/lib/db";
import { addDays, formatDateLong, isValidDate, minToTime, nowInShop } from "@/lib/time";
import { rub, telHref } from "@/lib/format";
import { EditButton } from "@/components/dash/AppointmentEditor";
import { StatusBadge } from "@/components/dash/StatusBadge";
import { QuickStatus } from "./QuickStatus";

export const metadata = { title: "Записи" };

type SP = { from?: string; to?: string; barber?: string; status?: string; q?: string };

export default async function AppointmentsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const today = nowInShop().date;
  const from = isValidDate(sp.from) ? sp.from : today;
  const to = isValidDate(sp.to) ? sp.to : addDays(today, 13);
  const q = sp.q?.trim();

  const [barbers, appts] = await Promise.all([
    prisma.barber.findMany({ orderBy: { sort: "asc" } }),
    prisma.appointment.findMany({
      where: {
        date: { gte: from, lte: to },
        ...(sp.barber ? { barberId: sp.barber } : {}),
        ...(sp.status ? { status: sp.status } : {}),
        ...(q ? { OR: [{ clientName: { contains: q } }, { clientPhone: { contains: q } }] } : {}),
      },
      include: { barber: true, service: true },
      orderBy: [{ date: "asc" }, { start: "asc" }],
      take: 300,
    }),
  ]);

  const byDate = new Map<string, typeof appts>();
  for (const a of appts) byDate.set(a.date, [...(byDate.get(a.date) ?? []), a]);

  return (
    <div>
      <p className="eyebrow">Администратор</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-3xl uppercase sm:text-4xl">Записи клиентов</h1>
        <EditButton className="btn-gold btn-sm">+ Создать вручную</EditButton>
      </div>

      <form className="card mt-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
        <input type="date" name="from" defaultValue={from} className="input [color-scheme:dark]" aria-label="С" />
        <input type="date" name="to" defaultValue={to} className="input [color-scheme:dark]" aria-label="По" />
        <select name="barber" defaultValue={sp.barber ?? ""} className="input">
          <option value="">Все мастера</option>
          {barbers.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <select name="status" defaultValue={sp.status ?? ""} className="input">
          <option value="">Все статусы</option>
          <option value="PENDING">Ожидается</option>
          <option value="DONE">Завершена</option>
          <option value="CANCELLED">Отменена</option>
        </select>
        <input name="q" defaultValue={q} placeholder="Имя или телефон" className="input" />
        <div className="flex gap-2">
          <button className="btn-gold flex-1">Найти</button>
          <Link href="/admin/appointments" className="btn-ghost px-4" aria-label="Сбросить">×</Link>
        </div>
      </form>

      <p className="mt-4 text-sm text-cream-dim">Найдено: {appts.length}</p>

      <div className="mt-4 space-y-8">
        {byDate.size === 0 && <div className="card p-10 text-center text-cream-dim">Записей по фильтру нет</div>}
        {[...byDate.entries()].map(([d, list]) => (
          <section key={d}>
            <h2 className="mb-3 text-sm uppercase tracking-widest text-gold first-letter:uppercase">{formatDateLong(d)}{d === today && " · сегодня"}</h2>
            <div className="card divide-y divide-line/60">
              {list.map((a) => (
                <div key={a.id} className={`flex flex-col gap-3 p-4 md:flex-row md:items-center ${a.status === "CANCELLED" ? "opacity-55" : ""}`}>
                  <div className="font-display text-xl tabular-nums md:w-28">{minToTime(a.start)}<span className="text-sm text-cream-mute">–{minToTime(a.end)}</span></div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">{a.clientName} <a href={telHref(a.clientPhone)} className="ml-1 text-sm font-normal tabular-nums text-cream-dim hover:text-gold">{a.clientPhone}</a></div>
                    <div className="text-sm text-cream-dim">{a.service.name} · {a.barber.name} · <span className="text-gold">{rub(a.price)}</span></div>
                    {a.comment && <div className="mt-1 text-sm italic text-cream-mute">«{a.comment}»</div>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={a.status} />
                    <QuickStatus id={a.id} status={a.status} />
                    <EditButton
                      className="btn-ghost btn-sm"
                      appt={{ id: a.id, barberId: a.barberId, serviceId: a.serviceId, date: a.date, start: a.start, clientName: a.clientName, clientPhone: a.clientPhone, comment: a.comment ?? "", status: a.status }}
                    >
                      Изменить / перенести
                    </EditButton>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
