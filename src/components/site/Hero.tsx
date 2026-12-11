"use client";
import { motion } from "framer-motion";
import { SITE } from "@/lib/site";
import { BookButton } from "./BookingContext";
import { ClockIcon, PinIcon } from "../Icons";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero({ barberCount }: { barberCount: number }) {
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden pt-20">
      {/* декоративный фон */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -right-40 top-1/4 h-[520px] w-[520px] rounded-full bg-gold/10 blur-[120px]" />
        <svg className="absolute right-[-8%] top-1/2 hidden h-[80vh] -translate-y-1/2 opacity-[0.07] lg:block" viewBox="0 0 64 64" fill="none">
          <path d="M18 46 L32 16 L46 46" stroke="#F5F5F0" strokeWidth="1.2" />
          <path d="M12 36 L52 30" stroke="#D4A359" strokeWidth="1.2" />
        </svg>
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
      </div>

      <div className="container-x relative">
        <motion.p className="eyebrow" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
          Барбершоп · Москва
        </motion.p>
        <motion.h1
          className="mt-5 font-display text-[clamp(3rem,13vw,8.5rem)] font-semibold uppercase leading-[0.98] tracking-tight"
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1, ease }}
        >
          Стрижка,<br />
          <span className="text-gold">достойная</span><br />
          мужчины
        </motion.h1>
        <motion.p className="mt-6 max-w-md text-lg text-cream-dim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.35 }}>
          {SITE.slogan} Выберите мастера и время — запись займёт 30 секунд.
        </motion.p>

        <motion.div className="mt-9 flex flex-col gap-3 sm:flex-row" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.5, ease }}>
          <BookButton className="btn-gold h-14 px-8 text-base">Записаться к мастеру</BookButton>
          <a href="#barbers" className="btn-ghost h-14 px-8 text-base">Наши барберы · {barberCount}</a>
        </motion.div>

        <motion.div className="mt-12 grid max-w-xl gap-4 text-sm sm:grid-cols-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75, duration: 0.8 }}>
          <div className="flex gap-3">
            <ClockIcon className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
            <div>
              {SITE.hours.map((h) => (
                <div key={h.days}><span className="text-cream-dim">{h.days}</span> <span className="tabular-nums">{h.time}</span></div>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <PinIcon className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
            <span className="text-cream-dim">{SITE.address}</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
