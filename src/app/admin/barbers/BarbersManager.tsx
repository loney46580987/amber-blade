"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteBarber, saveBarber } from "@/actions/admin";
import { Modal } from "@/components/Modal";
import { Avatar } from "@/components/Avatar";
import { PhoneIcon } from "@/components/Icons";
import { formatPhoneInput } from "@/lib/phone";
import { minToTime, WEEKDAYS_ORDERED } from "@/lib/time";
import { plural, telHref } from "@/lib/format";

type B = {
  id: string; name: string; specialization: string; experience: number; phone: string; telegram: string; bio: string;
  workStart: number; workEnd: number; workDays: number[]; active: boolean; sort: number; login: string; serviceIds: string[]; appts: number;
};

export function BarbersManager({ barbers, services }: { barbers: B[]; services: { id: string; name: string; active: boolean }[] }) {
  const router = useRouter();
  const [edit, setEdit] = useState<Partial<B> | null>(null);
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const open = (b: Partial<B>) => { setError(null); setPhone(b.phone ?? ""); setEdit(b); };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const r = await saveBarber(fd);
      if (r.error) return setError(r.error);
      setEdit(null);
      router.refresh();
    });
  };
  const remove = (b: B) => {
    if (!confirm(`Удалить барбера «${b.name}»?${b.appts ? `\nВместе с ним удалятся ${b.appts} записей. Чтобы сохранить историю — просто снимите галочку «Активен».` : ""}`)) return;
    start(async () => { await deleteBarber(b.id); router.refresh(); });
  };

  return (
    <>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-3xl uppercase sm:text-4xl">Барберы</h1>
        <button className="btn-gold btn-sm" onClick={() => open({ active: true, experience: 1, workStart: 600, workEnd: 1200, workDays: [1, 2, 3, 4, 5], serviceIds: services.map((s) => s.id), sort: barbers.length })}>+ Добавить барбера</button>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {barbers.map((b) => (
          <article key={b.id} className={`card card-hover p-5 ${b.active ? "" : "opacity-50"}`}>
            <div className="flex items-start gap-4">
              <Avatar compact name={b.name} className="h-16 w-16 shrink-0 rounded-xl text-xl" />
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-semibold">{b.name}</h3>
                <p className="text-sm text-gold">{b.specialization}</p>
                <p className="text-xs text-cream-mute">Стаж {b.experience} {plural(b.experience, "год", "года", "лет")} · логин <span className="text-cream-dim">{b.login || "—"}</span></p>
              </div>
            </div>
            <a href={telHref(b.phone)} className="mt-4 flex items-center gap-2 tabular-nums hover:text-gold"><PhoneIcon className="h-4 w-4 text-gold" />{b.phone}</a>
            <div className="mt-3 flex flex-wrap items-center gap-1">
              {WEEKDAYS_ORDERED.map((d) => <span key={d.n} className={`w-7 rounded py-0.5 text-center text-[11px] ${b.workDays.includes(d.n) ? "bg-gold/15 text-gold" : "text-cream-mute"}`}>{d.label}</span>)}
              <span className="ml-1 text-xs tabular-nums text-cream-dim">{minToTime(b.workStart)}–{minToTime(b.workEnd)}</span>
            </div>
            <p className="mt-2 text-xs text-cream-mute">Услуг: {b.serviceIds.length} · записей: {b.appts}{!b.active && " · скрыт с сайта"}</p>
            <div className="mt-4 flex gap-2">
              <button className="btn-ghost btn-sm flex-1" onClick={() => open(b)}>Редактировать</button>
              <button className="btn-ghost btn-sm hover:border-red-400 hover:text-red-300" disabled={pending} onClick={() => remove(b)}>Удалить</button>
            </div>
          </article>
        ))}
      </div>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Редактировать барбера" : "Новый барбер"} wide>
        {edit && (
          <form onSubmit={submit} className="space-y-5">
            <input type="hidden" name="id" value={edit.id ?? ""} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className="label">Имя и фамилия</label><input name="name" className="input" defaultValue={edit.name} required /></div>
              <div><label className="label">Специализация</label><input name="specialization" className="input" defaultValue={edit.specialization} /></div>
              <div><label className="label">Стаж, лет</label><input name="experience" type="number" min={0} max={60} className="input" defaultValue={edit.experience} /></div>
              <div><label className="label">Телефон</label><input name="phone" type="tel" className="input tabular-nums" value={phone} onChange={(e) => setPhone(formatPhoneInput(e.target.value))} required /></div>
              <div><label className="label">Telegram</label><input name="telegram" className="input" defaultValue={edit.telegram} placeholder="username без @" /></div>
              <div className="sm:col-span-2"><label className="label">О мастере</label><textarea name="bio" className="input min-h-[70px] py-3" defaultValue={edit.bio} /></div>
            </div>

            <fieldset>
              <legend className="label">Рабочие дни и часы</legend>
              <div className="flex flex-wrap gap-1.5">
                {WEEKDAYS_ORDERED.map((d) => (
                  <label key={d.n} className="cursor-pointer">
                    <input type="checkbox" name="workDays" value={d.n} defaultChecked={edit.workDays?.includes(d.n)} className="peer sr-only" />
                    <span className="grid h-11 w-11 place-items-center rounded-xl border border-line text-sm transition peer-checked:border-gold peer-checked:bg-gold peer-checked:text-ink peer-focus-visible:ring-2 peer-focus-visible:ring-gold/40">{d.label}</span>
                  </label>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <input name="workStart" type="time" step={1800} className="input w-auto [color-scheme:dark]" defaultValue={minToTime(edit.workStart ?? 600)} />
                <span className="text-cream-mute">—</span>
                <input name="workEnd" type="time" step={1800} className="input w-auto [color-scheme:dark]" defaultValue={minToTime(edit.workEnd ?? 1200)} />
              </div>
            </fieldset>

            <fieldset>
              <legend className="label">Услуги мастера</legend>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {services.map((s) => (
                  <label key={s.id} className="flex cursor-pointer items-center gap-3 rounded-lg border border-line px-3 py-2.5 text-sm transition has-[:checked]:border-gold/60">
                    <input type="checkbox" name="services" value={s.id} defaultChecked={edit.serviceIds?.includes(s.id)} className="h-4 w-4 accent-[#D4A359]" />
                    {s.name}{!s.active && <span className="text-xs text-cream-mute">(скрыта)</span>}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="rounded-xl border border-line p-4">
              <legend className="label px-2">Доступ в кабинет</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="label">Логин</label><input name="login" className="input" defaultValue={edit.login} autoCapitalize="none" required /></div>
                <div><label className="label">Пароль</label><input name="password" type="text" className="input" placeholder={edit.id ? "Оставьте пустым — не менять" : "Минимум 6 символов"} autoComplete="new-password" /></div>
              </div>
            </fieldset>

            <div className="flex flex-wrap items-center gap-6">
              <label className="flex items-center gap-3 text-sm"><input type="checkbox" name="active" defaultChecked={edit.active} className="h-5 w-5 accent-[#D4A359]" /> Активен (виден на сайте)</label>
              <label className="flex items-center gap-2 text-sm">Порядок <input name="sort" type="number" className="input min-h-[40px] w-20" defaultValue={edit.sort} /></label>
            </div>

            {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
            <button className="btn-gold w-full" disabled={pending}>{pending ? "Сохраняем…" : "Сохранить"}</button>
          </form>
        )}
      </Modal>
    </>
  );
}
