import Link from "next/link";
import { SITE } from "@/lib/site";
import { telHref } from "@/lib/format";
import { Logo } from "../Logo";
import { ClockIcon, LockIcon, PhoneIcon, PinIcon } from "../Icons";
import { Reveal } from "../Reveal";

export function Footer() {
  const { lat, lon } = SITE.map;
  const d = 0.006;
  const bbox = `${lon - d * 1.6},${lat - d},${lon + d * 1.6},${lat + d}`;
  return (
    <footer id="contacts" className="scroll-mt-20 border-t border-line/50 pb-28 pt-20 sm:pb-12">
      <div className="container-x">
        <Reveal className="grid gap-10 lg:grid-cols-2">
          <div>
            <Logo />
            <p className="eyebrow mt-10">Контакты</p>
            <h2 className="h-section mt-3">Как нас найти</h2>
            <ul className="mt-8 space-y-5">
              <li className="flex gap-3">
                <PinIcon className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <div><div>{SITE.address}</div><div className="mt-1 text-sm text-cream-dim">{SITE.addressHint}</div></div>
              </li>
              <li className="flex gap-3">
                <PhoneIcon className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <a href={telHref(SITE.phone)} className="font-display text-2xl tabular-nums tracking-wide transition hover:text-gold">{SITE.phone}</a>
              </li>
              <li className="flex gap-3">
                <ClockIcon className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <div>{SITE.hours.map((h) => <div key={h.days}><span className="text-cream-dim">{h.days}</span> {h.time}</div>)}</div>
              </li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-2">
              {SITE.socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener" className="btn-ghost btn-sm">{s.label}</a>
              ))}
            </div>
          </div>
          <div className="card overflow-hidden">
            <iframe
              title="Карта проезда"
              loading="lazy"
              className="h-[320px] w-full border-0 opacity-90 [filter:invert(.92)_hue-rotate(180deg)_saturate(.4)_brightness(.9)] lg:h-full lg:min-h-[420px]"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`}
            />
          </div>
        </Reveal>

        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-line/50 pt-8 text-xs text-cream-mute sm:flex-row">
          <span>© {new Date().getFullYear()} {SITE.name}. Все права защищены.</span>
          <Link href="/login" className="inline-flex items-center gap-2 uppercase tracking-[0.16em] transition hover:text-gold">
            <LockIcon className="h-3.5 w-3.5" /> Панель управления
          </Link>
        </div>
      </div>
    </footer>
  );
}
