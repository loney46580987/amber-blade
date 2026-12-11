"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useBooking } from "./BookingContext";
import { Avatar } from "../Avatar";
import { Modal } from "../Modal";
import { ArrowLeft, ArrowRight, CheckIcon, PhoneIcon } from "../Icons";
import { duration, rub, telHref } from "@/lib/format";
import { formatPhoneInput, isValidPhone } from "@/lib/phone";
import { addDays, formatDateLong, formatDayShort, minToTime, weekday } from "@/lib/time";
import type { BookingResult, PublicBarber, PublicService } from "@/lib/types";

const STEPS = ["Мастер", "Услуга", "Время", "Контакты"];
const DAYS_AHEAD = 21;

type Slot = { start: number; free: boolean };

export function BookingWizard({ barbers, services, today }: { barbers: PublicBarber[]; services: PublicService[]; today: string }) {
  const { preset } = useBooking();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [barberId, setBarberId] = useState<string>();
  const [serviceId, setServiceId] = useState<string>();
  const [date, setDate] = useState<string>();
  const [start, setStart] = useState<number>();
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<BookingResult | null>(null);

  const barber = barbers.find((b) => b.id === barberId);
  const service = services.find((s) => s.id === serviceId);
  const barberServices = useMemo(() => services.filter((s) => barber?.serviceIds.includes(s.id)), [services, barber]);
  const days = useMemo(() => Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(today, i)), [today]);

  const go = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
    setError(null);
  };

  // «Записаться к этому мастеру» из карточки
  useEffect(() => {
    if (!preset.nonce) return;
    if (preset.barberId) {
      setBarberId(preset.barberId);
      setServiceId(undefined);
      setDate(undefined);
      setStart(undefined);
      setDir(1);
      setStep(1);
    } else if (step > 0 && !barberId) setStep(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset]);

  // запомненные контакты
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("ab_client") || "{}");
      if (saved.name) setName(saved.name);
      if (saved.phone) setPhone(saved.phone);
    } catch {}
  }, []);

  // ближайший рабочий день по умолчанию
  useEffect(() => {
    if (step === 2 && barber && !date) setDate(days.find((d) => barber.workDays.includes(weekday(d))));
  }, [step, barber, date, days]);

  // загрузка слотов
  useEffect(() => {
    if (!barberId || !serviceId || !date) return;
    let alive = true;
    setSlotsLoading(true);
    fetch(`/api/slots?barberId=${barberId}&serviceId=${serviceId}&date=${date}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => alive && setSlots(d.slots ?? []))
      .catch(() => alive && setSlots([]))
      .finally(() => alive && setSlotsLoading(false));
    return () => {
      alive = false;
    };
  }, [barberId, serviceId, date, result]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Как к вам обращаться?");
    if (!isValidPhone(phone)) return setError("Проверьте номер телефона");
    setSending(true);
    setError(null);
    try {
      const r = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ barberId, serviceId, date, start, clientName: name, clientPhone: phone, comment }),
      });
      const d = await r.json();
      if (!r.ok) {
        setError(d.error || "Ошибка");
        if (d.code === "SLOT_TAKEN") {
          setStart(undefined);
          setSlots(null);
          setTimeout(() => go(2), 1200);
        }
        return;
      }
      localStorage.setItem("ab_client", JSON.stringify({ name, phone }));
      setResult(d);
    } catch {
      setError("Нет соединения. Попробуйте ещё раз.");
    } finally {
      setSending(false);
    }
  }

  function reset() {
    setResult(null);
    setStep(0);
    setBarberId(undefined);
    setServiceId(undefined);
    setDate(undefined);
    setStart(undefined);
    setComment("");
  }

  const freeCount = slots?.filter((s) => s.free).length ?? 0;

  return (
    <div id="booking-wizard" className="card relative scroll-mt-20 overflow-hidden">
      {/* прогресс */}
      <div className="border-b border-line/70 px-4 pt-4 sm:px-6">
        <div className="no-scrollbar flex gap-1 overflow-x-auto pb-4">
          {STEPS.map((label, i) => {
            const reachable = i <= step || (i === 1 && barber) || (i === 2 && service) || (i === 3 && start !== undefined);
            return (
              <button
                key={label}
                type="button"
                disabled={!reachable}
                onClick={() => go(i)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-sm transition ${i === step ? "bg-gold/15 text-gold" : reachable ? "text-cream-dim hover:text-cream" : "text-cream-mute"}`}
              >
                <span className={`grid h-6 w-6 place-items-center rounded-full border text-xs font-semibold ${i < step ? "border-gold bg-gold text-ink" : i === step ? "border-gold" : "border-line"}`}>
                  {i < step ? <CheckIcon className="h-3.5 w-3.5" /> : i + 1}
                </span>
                {label}
              </button>
            );
          })}
        </div>
        <div className="-mx-4 h-0.5 bg-line sm:-mx-6">
          <motion.div className="h-full bg-gold" animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} transition={{ type: "spring", damping: 25 }} />
        </div>
      </div>

      <div className="relative min-h-[420px] p-4 sm:p-6">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={step}
            custom={dir}
            initial={{ opacity: 0, x: dir * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -40 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {step === 0 && (
              <div>
                <StepTitle n={1} title="Выберите мастера" />
                <div className="grid gap-3 sm:grid-cols-3">
                  {barbers.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        if (b.id !== barberId) {
                          setServiceId(undefined);
                          setDate(undefined);
                          setStart(undefined);
                        }
                        setBarberId(b.id);
                        go(1);
                      }}
                      className={`group flex items-center gap-4 rounded-xl border p-3 text-left transition-all active:scale-[0.98] sm:flex-col sm:items-stretch ${b.id === barberId ? "border-gold shadow-glow" : "border-line hover:border-gold/60"}`}
                    >
                      <Avatar name={b.name} className="h-16 w-16 shrink-0 rounded-lg sm:h-36 sm:w-full" />
                      <div>
                        <div className="font-semibold">{b.name}</div>
                        <div className="text-sm text-cream-dim">{b.specialization}</div>
                      </div>
                      <ArrowRight className="ml-auto h-5 w-5 text-cream-mute transition group-hover:translate-x-1 group-hover:text-gold sm:hidden" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 1 && barber && (
              <div>
                <StepTitle n={2} title="Выберите услугу" sub={`Мастер: ${barber.name}`} />
                <div className="grid gap-2.5">
                  {barberServices.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        if (s.id !== serviceId) setStart(undefined);
                        setServiceId(s.id);
                        go(2);
                      }}
                      className={`flex items-center justify-between gap-4 rounded-xl border p-4 text-left transition-all active:scale-[0.99] ${s.id === serviceId ? "border-gold shadow-glow" : "border-line hover:border-gold/60"}`}
                    >
                      <div>
                        <div className="font-semibold">{s.name}</div>
                        <div className="mt-0.5 text-sm text-cream-dim">{duration(s.duration)}</div>
                      </div>
                      <div className="shrink-0 font-display text-xl text-gold">{rub(s.price)}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && barber && service && (
              <div>
                <StepTitle n={3} title="Дата и время" sub={`${service.name} · ${duration(service.duration)}`} />
                <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
                  {days.map((d) => {
                    const works = barber.workDays.includes(weekday(d));
                    const { wd, day } = formatDayShort(d);
                    const active = d === date;
                    return (
                      <button
                        key={d}
                        type="button"
                        disabled={!works}
                        onClick={() => {
                          setDate(d);
                          setStart(undefined);
                          setSlots(null);
                        }}
                        className={`flex h-[72px] w-[64px] shrink-0 flex-col items-center justify-center rounded-xl border transition-all active:scale-95 disabled:opacity-30 ${active ? "border-gold bg-gold text-ink" : "border-line hover:border-gold/60"}`}
                      >
                        <span className={`text-[10px] uppercase ${active ? "text-ink/70" : "text-cream-dim"}`}>{d === today ? "Сегодня" : wd}</span>
                        <span className="font-display text-2xl leading-tight">{day}</span>
                      </button>
                    );
                  })}
                </div>

                {date && <p className="mb-3 mt-4 text-sm text-cream-dim first-letter:uppercase">{formatDateLong(date)}</p>}

                {slotsLoading && !slots ? (
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                    {Array.from({ length: 12 }).map((_, i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-line/50" />)}
                  </div>
                ) : slots && freeCount === 0 ? (
                  <div className="rounded-xl border border-dashed border-line p-6 text-center text-cream-dim">
                    На этот день свободного времени нет — выберите другую дату
                  </div>
                ) : (
                  <div className={`grid grid-cols-4 gap-2 transition-opacity sm:grid-cols-6 ${slotsLoading ? "opacity-50" : ""}`}>
                    {slots?.map((s) => (
                      <button
                        key={s.start}
                        type="button"
                        disabled={!s.free}
                        onClick={() => setStart(s.start)}
                        className={`h-12 rounded-xl border text-[15px] font-medium tabular-nums transition-all active:scale-95 disabled:cursor-not-allowed disabled:border-transparent disabled:bg-line/30 disabled:text-cream-mute disabled:line-through ${start === s.start ? "border-gold bg-gold text-ink shadow-glow" : "border-line hover:border-gold hover:text-gold hover:shadow-glow"}`}
                      >
                        {minToTime(s.start)}
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-6 flex gap-3">
                  <button type="button" className="btn-ghost px-4" onClick={() => go(1)} aria-label="Назад"><ArrowLeft /></button>
                  <button type="button" className="btn-gold flex-1" disabled={start === undefined} onClick={() => go(3)}>
                    {start !== undefined ? `Далее · ${minToTime(start)}` : "Выберите время"}
                  </button>
                </div>
              </div>
            )}

            {step === 3 && barber && service && date && start !== undefined && (
              <form onSubmit={submit}>
                <StepTitle n={4} title="Ваши контакты" />
                <div className="mb-5 rounded-xl border border-line bg-ink/60 p-4 text-sm">
                  <Row k="Мастер" v={barber.name} />
                  <Row k="Услуга" v={service.name} />
                  <Row k="Когда" v={`${formatDateLong(date)}, ${minToTime(start)}`} />
                  <Row k="Стоимость" v={rub(service.price)} gold />
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="label" htmlFor="bk-name">Имя</label>
                    <input id="bk-name" className="input" autoComplete="given-name" placeholder="Как к вам обращаться" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required />
                  </div>
                  <div>
                    <label className="label" htmlFor="bk-phone">Телефон</label>
                    <input id="bk-phone" className="input tabular-nums" type="tel" inputMode="tel" autoComplete="tel" placeholder="+7 (___) ___-__-__" value={phone} onChange={(e) => setPhone(formatPhoneInput(e.target.value))} required />
                  </div>
                  <div>
                    <label className="label" htmlFor="bk-comment">Комментарий <span className="normal-case tracking-normal text-cream-mute">— необязательно</span></label>
                    <textarea id="bk-comment" className="input min-h-[84px] py-3" placeholder="Пожелания мастеру" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} />
                  </div>
                </div>
                <AnimatePresence>
                  {error && (
                    <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>
                <div className="mt-6 flex gap-3">
                  <button type="button" className="btn-ghost px-4" onClick={() => go(2)} aria-label="Назад"><ArrowLeft /></button>
                  <button type="submit" className="btn-gold flex-1" disabled={sending}>
                    {sending ? "Записываем…" : "Подтвердить запись"}
                  </button>
                </div>
                <p className="mt-3 text-center text-xs text-cream-mute">Нажимая кнопку, вы соглашаетесь на обработку персональных данных</p>
              </form>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <Modal open={!!result} onClose={reset}>
        {result && (
          <div className="text-center">
            <motion.div
              initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", delay: 0.1, damping: 12 }}
              className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full bg-gold text-ink"
            >
              <CheckIcon className="h-10 w-10" />
            </motion.div>
            <h3 className="font-display text-3xl uppercase">Вы записаны!</h3>
            <p className="mt-2 text-cream-dim">{result.clientName}, ждём вас в барбершопе</p>
            <div className="mt-6 rounded-xl border border-line bg-ink/60 p-4 text-left text-sm">
              <Row k="Дата" v={formatDateLong(result.date)} />
              <Row k="Время" v={`${minToTime(result.start)} – ${minToTime(result.start + result.duration)}`} />
              <Row k="Мастер" v={result.barberName} />
              <Row k="Услуга" v={result.serviceName} />
              <Row k="К оплате" v={rub(result.price)} gold />
            </div>
            <p className="mt-4 text-xs text-cream-mute">Если планы изменятся — позвоните мастеру, пожалуйста</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <a href={telHref(result.barberPhone)} className="btn-ghost"><PhoneIcon /> Позвонить</a>
              <button className="btn-gold" onClick={reset}>Готово</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function StepTitle({ n, title, sub }: { n: number; title: string; sub?: string }) {
  return (
    <div className="mb-5">
      <div className="text-xs uppercase tracking-[0.25em] text-cream-mute">Шаг {n} из 4</div>
      <h3 className="mt-1 font-display text-2xl uppercase tracking-wide sm:text-3xl">{title}</h3>
      {sub && <p className="mt-1 text-sm text-gold">{sub}</p>}
    </div>
  );
}

function Row({ k, v, gold }: { k: string; v: string; gold?: boolean }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line/50 py-2 last:border-0">
      <span className="text-cream-dim">{k}</span>
      <span className={`text-right font-medium first-letter:uppercase ${gold ? "text-gold" : ""}`}>{v}</span>
    </div>
  );
}
