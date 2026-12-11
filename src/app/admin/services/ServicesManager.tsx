"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteService, saveService } from "@/actions/admin";
import { Modal } from "@/components/Modal";
import { duration, rub } from "@/lib/format";

type S = { id: string; name: string; description: string; price: number; duration: number; active: boolean; sort: number; barbers: number; appts: number };

export function ServicesManager({ services }: { services: S[] }) {
  const router = useRouter();
  const [edit, setEdit] = useState<Partial<S> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const r = await saveService(fd);
      if (r.error) return setError(r.error);
      setEdit(null);
      router.refresh();
    });
  };
  const remove = (s: S) => {
    if (!confirm(`Удалить услугу «${s.name}»?${s.appts ? "\nПо ней есть записи — услуга будет скрыта, а не удалена." : ""}`)) return;
    start(async () => { await deleteService(s.id); router.refresh(); });
  };

  return (
    <>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-3xl uppercase sm:text-4xl">Услуги и цены</h1>
        <button className="btn-gold btn-sm" onClick={() => { setError(null); setEdit({ active: true, duration: 60, sort: services.length }); }}>+ Добавить услугу</button>
      </div>
      <div className="card mt-6 divide-y divide-line/60">
        {services.map((s) => (
          <div key={s.id} className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center ${s.active ? "" : "opacity-50"}`}>
            <div className="min-w-0 flex-1">
              <div className="font-semibold">{s.name} {!s.active && <span className="chip ml-2 border-line text-cream-mute">скрыта</span>}</div>
              {s.description && <div className="text-sm text-cream-dim">{s.description}</div>}
              <div className="mt-1 text-xs text-cream-mute">{duration(s.duration)} · мастеров: {s.barbers} · записей: {s.appts}</div>
            </div>
            <div className="font-display text-2xl tabular-nums text-gold">{rub(s.price)}</div>
            <div className="flex gap-2">
              <button className="btn-ghost btn-sm" onClick={() => { setError(null); setEdit(s); }}>Изменить</button>
              <button className="btn-ghost btn-sm hover:border-red-400 hover:text-red-300" disabled={pending} onClick={() => remove(s)}>Удалить</button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Услуга" : "Новая услуга"}>
        {edit && (
          <form onSubmit={submit} className="space-y-4">
            <input type="hidden" name="id" value={edit.id ?? ""} />
            <div><label className="label">Название</label><input name="name" className="input" defaultValue={edit.name} required /></div>
            <div><label className="label">Описание</label><textarea name="description" className="input min-h-[70px] py-3" defaultValue={edit.description} /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="label">Цена, ₽</label><input name="price" type="number" min={0} step={50} className="input" defaultValue={edit.price} required /></div>
              <div><label className="label">Мин</label><input name="duration" type="number" min={10} max={480} step={5} className="input" defaultValue={edit.duration} required /></div>
              <div><label className="label">Порядок</label><input name="sort" type="number" className="input" defaultValue={edit.sort} /></div>
            </div>
            <label className="flex items-center gap-3 text-sm"><input type="checkbox" name="active" defaultChecked={edit.active} className="h-5 w-5 accent-[#D4A359]" /> Показывать на сайте</label>
            {!edit.id && <p className="text-xs text-cream-mute">Новая услуга автоматически добавится всем мастерам — список можно поправить в карточке барбера.</p>}
            {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
            <button className="btn-gold w-full" disabled={pending}>{pending ? "Сохраняем…" : "Сохранить"}</button>
          </form>
        )}
      </Modal>
    </>
  );
}
