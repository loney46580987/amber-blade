"use client";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, useTransition } from "react";
import { deleteAppointment, saveAppointment } from "@/actions/admin";
import { Modal } from "../Modal";
import { formatPhoneInput } from "@/lib/phone";
import { minToTime, parseDays, weekday } from "@/lib/time";
import { rub } from "@/lib/format";

export type EdBarber = { id: string; name: string; workDays: string; serviceIds: string[] };
export type EdService = { id: string; name: string; duration: number; price: number };
export type EdAppt = {
  id?: string; barberId: string; serviceId: string; date: string; start?: number;
  clientName: string; clientPhone: string; comment: string; status: string;
};

type Ctx = { edit: (a?: Partial<EdAppt>) => void };
const C = createContext<Ctx | null>(null);
export const useApptEditor = () => useContext(C)!;

export function AppointmentEditorProvider({
  barbers, services, today, children,
}: { barbers: EdBarber[]; services: EdService[]; today: string; children: React.ReactNode }) {
  const [appt, setAppt] = useState<EdAppt | null>(null);
  const edit = useCallback(
    (a?: Partial<EdAppt>) =>
      setAppt({
        barberId: barbers[0]?.id ?? "", serviceId: "", date: today, clientName: "", clientPhone: "", comment: "", status: "PENDING",
        ...a,
      }),
    [barbers, today],
  );
  return (
    <C.Provider value={{ edit }}>
      {children}
      <Modal open={!!appt} onClose={() => setAppt(null)} title={appt?.id ? "Запись" : "Новая запись"} wide>
        {appt && <Editor key={appt.id ?? "new"} initial={appt} barbers={barbers} services={services} onDone={() => setAppt(null)} />}
      </Modal>
    </C.Provider>
  );
}

export function EditButton({ appt, className, style, children }: { appt?: Partial<EdAppt>; className?: string; style?: React.CSSProperties; children: React.ReactNode }) {
  const { edit } = useApptEditor();
  return <button type="button" className={className} style={style} onClick={() => edit(appt)}>{children}</button>;
}

function Editor({ initial, barbers, services, onDone }: { initial: EdAppt; barbers: EdBarber[]; services: EdService[]; onDone: () => void }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [f, setF] = useState(initial);
  const [time, setTime] = useState(initial.start !== undefined ? minToTime(initial.start) : "");
  const [slots, setSlots] = useState<{ start: number; free: boolean }[] | null>(null);
  const [working, setWorking] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof EdAppt>(k: K, v: EdAppt[K]) => setF((p) => ({ ...p, [k]: v }));

  const barber = barbers.find((b) => b.id === f.barberId);
  const avail = services.filter((s) => barber?.serviceIds.includes(s.id) || s.id === f.serviceId);

  useEffect(() => {
    if (!f.serviceId && avail[0]) set("serviceId", avail[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f.barberId]);

  useEffect(() => {
    if (!f.barberId || !f.serviceId || !f.date) return;
    const q = new URLSearchParams({ barberId: f.barberId, serviceId: f.serviceId, date: f.date, ...(f.id ? { exclude: f.id } : {}) });
    fetch(`/api/slots?${q}`, { cache: "no-store" }).then((r) => r.json()).then((d) => {
      setSlots(d.slots ?? []);
      setWorking(!!d.working);
    });
  }, [f.barberId, f.serviceId, f.date, f.id]);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const r = await saveAppointment(fd);
      if (r.error) return setError(r.error);
      router.refresh();
      onDone();
    });
  }

  function remove() {
    if (!f.id || !confirm("Удалить запись безвозвратно?")) return;
    start(async () => {
      await deleteAppointment(f.id!);
      router.refresh();
      onDone();
    });
  }

  const svc = services.find((s) => s.id === f.serviceId);
  const dayOff = barber && !parseDays(barber.workDays).includes(weekday(f.date));

  return (
    <form onSubmit={submit} className="space-y-4">
      <input type="hidden" name="id" value={f.id ?? ""} />
      <input type="hidden" name="time" value={time} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Мастер</label>
          <select name="barberId" className="input" value={f.barberId} onChange={(e) => { set("barberId", e.target.value); set("serviceId", ""); }}>
            {barbers.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Услуга</label>
          <select name="serviceId" className="input" value={f.serviceId} onChange={(e) => set("serviceId", e.target.value)}>
            {avail.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.duration} мин · {rub(s.price)}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Дата</label>
          <input name="date" type="date" className="input [color-scheme:dark]" value={f.date} onChange={(e) => set("date", e.target.value)} required />
        </div>
        <div>
          <label className="label">Время (вручную)</label>
          <input type="time" step={300} className="input [color-scheme:dark]" value={time} onChange={(e) => setTime(e.target.value)} required />
        </div>
      </div>

      <div>
        <div className="label">Свободные слоты {svc && <span className="normal-case tracking-normal text-cream-mute">· {svc.duration} мин</span>}</div>
        {dayOff || !working ? (
          <p className="text-sm text-cream-dim">У мастера выходной по графику — время можно указать вручную.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {slots?.map((s) => (
              <button
                key={s.start} type="button" disabled={!s.free} onClick={() => setTime(minToTime(s.start))}
                className={`h-9 rounded-lg border px-2.5 text-sm tabular-nums transition active:scale-95 disabled:border-transparent disabled:bg-line/30 disabled:text-cream-mute disabled:line-through ${time === minToTime(s.start) ? "border-gold bg-gold text-ink" : "border-line hover:border-gold"}`}
              >
                {minToTime(s.start)}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">Клиент</label><input name="clientName" className="input" value={f.clientName} onChange={(e) => set("clientName", e.target.value)} required /></div>
        <div><label className="label">Телефон</label><input name="clientPhone" type="tel" className="input tabular-nums" value={f.clientPhone} onChange={(e) => set("clientPhone", formatPhoneInput(e.target.value))} required /></div>
      </div>
      <div><label className="label">Комментарий</label><textarea name="comment" className="input min-h-[70px] py-3" value={f.comment} onChange={(e) => set("comment", e.target.value)} /></div>
      <div>
        <label className="label">Статус</label>
        <div className="grid grid-cols-3 gap-1 rounded-xl border border-line bg-ink p-1">
          {[["PENDING", "Ожидается"], ["DONE", "Завершена"], ["CANCELLED", "Отменена"]].map(([v, l]) => (
            <label key={v} className={`cursor-pointer rounded-lg py-2.5 text-center text-sm font-medium transition ${f.status === v ? "bg-gold text-ink" : "text-cream-dim hover:bg-line/50"}`}>
              <input type="radio" name="status" value={v} checked={f.status === v} onChange={() => set("status", v)} className="sr-only" />{l}
            </label>
          ))}
        </div>
      </div>

      {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
        {f.id && <button type="button" onClick={remove} className="btn-ghost text-red-300 hover:border-red-400 hover:text-red-300">Удалить</button>}
        <button className="btn-gold flex-1" disabled={pending}>{pending ? "Сохраняем…" : f.id ? "Сохранить изменения" : "Создать запись"}</button>
      </div>
    </form>
  );
}
