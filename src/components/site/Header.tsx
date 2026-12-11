"use client";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "../Logo";
import { BookButton } from "./BookingContext";

const LINKS = [
  { href: "#barbers", label: "Мастера" },
  { href: "#services", label: "Услуги" },
  { href: "#contacts", label: "Контакты" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled || open ? "border-b border-line/60 bg-ink/85 backdrop-blur-xl" : "bg-transparent"}`}>
      <div className="container-x flex h-16 items-center justify-between sm:h-20">
        <Logo />
        <nav className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="text-sm uppercase tracking-[0.16em] text-cream-dim transition hover:text-gold">{l.label}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login" className="hidden text-xs uppercase tracking-[0.16em] text-cream-mute transition hover:text-gold lg:block lg:pr-4">Вход для персонала</Link>
          <BookButton className="btn-gold btn-sm hidden sm:inline-flex">Записаться</BookButton>
          <button
            className="grid h-11 w-11 place-items-center rounded-xl border border-line active:scale-90 md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Меню"
            aria-expanded={open}
          >
            <div className="relative h-3 w-5">
              <span className={`absolute left-0 h-0.5 w-5 bg-cream transition-all ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-0.5 w-5 bg-cream transition-all ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </div>
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden md:hidden"
          >
            <div className="container-x flex flex-col gap-1 pb-6">
              {LINKS.map((l) => (
                <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="border-b border-line/50 py-4 font-display text-2xl uppercase tracking-wide">{l.label}</a>
              ))}
              <div onClick={() => setOpen(false)} className="mt-4 grid"><BookButton>Записаться онлайн</BookButton></div>
              <Link href="/login" className="mt-3 text-center text-xs uppercase tracking-[0.16em] text-cream-mute">Вход для персонала</Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
