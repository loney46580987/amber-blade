import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { minToTime, WEEKDAYS_ORDERED, parseDays } from "@/lib/time";
import { ProfileForm, PasswordForm } from "./Forms";

export const metadata = { title: "Профиль" };

export default async function ProfilePage() {
  const s = await requireRole("BARBER");
  const b = await prisma.barber.findUniqueOrThrow({ where: { id: s.barberId! }, include: { services: true } });
  const days = parseDays(b.workDays);
  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <section className="card p-5 sm:p-6">
        <p className="eyebrow">Профиль</p>
        <h1 className="mt-2 font-display text-3xl uppercase">Данные на сайте</h1>
        <p className="mt-1 text-sm text-cream-dim">Номер телефона и мессенджер увидят клиенты в вашей карточке.</p>
        <ProfileForm barber={{ name: b.name, phone: b.phone, specialization: b.specialization, telegram: b.telegram ?? "", bio: b.bio ?? "" }} />
      </section>
      <div className="space-y-6">
        <section className="card p-5 sm:p-6">
          <h2 className="font-display text-xl uppercase">График и услуги</h2>
          <div className="mt-4 flex flex-wrap gap-1">
            {WEEKDAYS_ORDERED.map((d) => (
              <span key={d.n} className={`w-9 rounded-md py-1.5 text-center text-xs ${days.includes(d.n) ? "bg-gold/15 text-gold" : "bg-line/30 text-cream-mute"}`}>{d.label}</span>
            ))}
          </div>
          <p className="mt-3 text-sm">{minToTime(b.workStart)} – {minToTime(b.workEnd)}</p>
          <ul className="mt-4 space-y-1 text-sm text-cream-dim">{b.services.map((x) => <li key={x.id}>· {x.name}</li>)}</ul>
          <p className="mt-4 text-xs text-cream-mute">График и список услуг меняет администратор.</p>
        </section>
        <section className="card p-5 sm:p-6">
          <h2 className="font-display text-xl uppercase">Смена пароля</h2>
          <PasswordForm />
        </section>
      </div>
    </div>
  );
}
