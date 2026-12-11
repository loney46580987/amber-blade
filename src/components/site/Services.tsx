import { Reveal } from "../Reveal";
import { duration, rub } from "@/lib/format";
import type { PublicService } from "@/lib/types";
import { BookButton } from "./BookingContext";

export function Services({ services }: { services: PublicService[] }) {
  return (
    <section id="services" className="scroll-mt-20 border-y border-line/50 bg-card/40 py-20 sm:py-28">
      <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.6fr]">
        <Reveal>
          <p className="eyebrow">Прайс</p>
          <h2 className="h-section mt-3">Услуги<br />и цены</h2>
          <p className="mt-4 max-w-sm text-cream-dim">В каждую услугу входят консультация, горячее полотенце и укладка премиальной косметикой.</p>
          <BookButton className="btn-ghost mt-8">Выбрать время</BookButton>
        </Reveal>
        <div>
          {services.map((s, i) => (
            <Reveal key={s.id} delay={i * 0.05}>
              <div className="group flex items-baseline gap-4 border-b border-line/60 py-5 transition-colors hover:border-gold/50">
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-3">
                    <h3 className="text-lg font-semibold transition group-hover:text-gold">{s.name}</h3>
                    <span className="hidden flex-1 border-b border-dotted border-line sm:block" />
                  </div>
                  {s.description && <p className="mt-1 text-sm text-cream-dim">{s.description}</p>}
                  <p className="mt-1 text-xs uppercase tracking-widest text-cream-mute">{duration(s.duration)}</p>
                </div>
                <div className="shrink-0 font-display text-2xl tabular-nums text-gold">{rub(s.price)}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
