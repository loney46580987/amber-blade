import { Avatar } from "../Avatar";
import { PhoneIcon, TelegramIcon, WhatsAppIcon } from "../Icons";
import { Reveal } from "../Reveal";
import { BookButton } from "./BookingContext";
import { plural, telHref, tgHref, waHref } from "@/lib/format";
import { minToTime, WEEKDAYS_ORDERED } from "@/lib/time";
import type { PublicBarber } from "@/lib/types";

export function Barbers({ barbers }: { barbers: PublicBarber[] }) {
  return (
    <section id="barbers" className="scroll-mt-20 py-20 sm:py-28">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow">Команда</p>
          <h2 className="h-section mt-3">Наши барберы</h2>
          <p className="mt-4 max-w-lg text-cream-dim">Позвоните или напишите мастеру напрямую — или запишитесь онлайн в один клик.</p>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {barbers.map((b, i) => (
            <Reveal key={b.id} delay={i * 0.08}>
              <article className="card card-hover group flex h-full flex-col overflow-hidden">
                <div className="relative">
                  <Avatar name={b.name} className="aspect-[4/3] w-full transition-transform duration-700 group-hover:scale-[1.03]" />
                  <span className="absolute left-4 top-4 rounded-full bg-ink/80 px-3 py-1 text-xs font-medium text-gold backdrop-blur">
                    Стаж {b.experience} {plural(b.experience, "год", "года", "лет")}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-2xl uppercase tracking-wide">{b.name}</h3>
                  <p className="text-sm text-gold">{b.specialization}</p>
                  {b.bio && <p className="mt-3 text-sm leading-relaxed text-cream-dim">{b.bio}</p>}

                  <div className="mt-4 flex flex-wrap gap-1">
                    {WEEKDAYS_ORDERED.map((d) => (
                      <span key={d.n} className={`w-8 rounded-md py-1 text-center text-[11px] ${b.workDays.includes(d.n) ? "bg-gold/15 text-gold" : "text-cream-mute"}`}>{d.label}</span>
                    ))}
                    <span className="ml-1 self-center text-xs tabular-nums text-cream-dim">{minToTime(b.workStart)}–{minToTime(b.workEnd)}</span>
                  </div>

                  <a href={telHref(b.phone)} className="mt-5 flex items-center gap-2 font-display text-xl tabular-nums tracking-wide transition hover:text-gold">
                    <PhoneIcon className="h-4 w-4 text-gold" /> {b.phone}
                  </a>

                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <a href={telHref(b.phone)} className="btn-ghost btn-sm px-0" aria-label={`Позвонить: ${b.name}`}><PhoneIcon className="h-4 w-4" /> <span className="hidden sm:inline">Звонок</span></a>
                    <a href={waHref(b.phone)} target="_blank" rel="noopener" className="btn-ghost btn-sm px-0" aria-label="WhatsApp"><WhatsAppIcon className="h-4 w-4" /> <span className="hidden sm:inline">WhatsApp</span></a>
                    <a href={tgHref(b.phone, b.telegram)} target="_blank" rel="noopener" className="btn-ghost btn-sm px-0" aria-label="Telegram"><TelegramIcon className="h-4 w-4" /> <span className="hidden sm:inline">Telegram</span></a>
                  </div>
                  <div className="mt-auto pt-4">
                    <BookButton barberId={b.id} className="btn-gold w-full">Записаться к этому мастеру</BookButton>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
