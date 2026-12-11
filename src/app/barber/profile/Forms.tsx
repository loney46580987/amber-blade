"use client";
import { useActionState, useState } from "react";
import { barberChangePassword, barberUpdateProfile } from "@/actions/barber";
import { formatPhoneInput } from "@/lib/phone";

type R = { error?: string; ok?: string } | undefined;

function Msg({ s }: { s: R }) {
  if (!s) return null;
  if (s.error) return <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{s.error}</p>;
  return <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">{s.ok}</p>;
}

export function ProfileForm({ barber }: { barber: { name: string; phone: string; specialization: string; telegram: string; bio: string } }) {
  const [state, action, pending] = useActionState<R, FormData>(barberUpdateProfile, undefined);
  const [phone, setPhone] = useState(barber.phone);
  return (
    <form action={action} className="mt-6 grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2"><label className="label">Имя</label><input name="name" className="input" defaultValue={barber.name} required /></div>
      <div><label className="label">Рабочий телефон</label><input name="phone" type="tel" className="input tabular-nums" value={phone} onChange={(e) => setPhone(formatPhoneInput(e.target.value))} required /></div>
      <div><label className="label">Telegram (username)</label><input name="telegram" className="input" defaultValue={barber.telegram} placeholder="без @" /></div>
      <div className="sm:col-span-2"><label className="label">Специализация</label><input name="specialization" className="input" defaultValue={barber.specialization} /></div>
      <div className="sm:col-span-2"><label className="label">О себе</label><textarea name="bio" className="input min-h-[96px] py-3" defaultValue={barber.bio} maxLength={300} /></div>
      <div className="space-y-3 sm:col-span-2">
        <Msg s={state} />
        <button className="btn-gold w-full sm:w-auto" disabled={pending}>{pending ? "Сохраняем…" : "Сохранить"}</button>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState<R, FormData>(barberChangePassword, undefined);
  return (
    <form action={action} className="mt-4 space-y-3">
      <input name="current" type="password" className="input" placeholder="Текущий пароль" autoComplete="current-password" required />
      <input name="next" type="password" className="input" placeholder="Новый пароль" autoComplete="new-password" minLength={6} required />
      <Msg s={state} />
      <button className="btn-ghost w-full" disabled={pending}>Изменить пароль</button>
    </form>
  );
}
