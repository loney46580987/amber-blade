"use client";
import { createContext, useCallback, useContext, useState } from "react";

type Ctx = { preset: { barberId?: string; nonce: number }; openBooking: (barberId?: string) => void };
const BookingCtx = createContext<Ctx | null>(null);

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [preset, setPreset] = useState<Ctx["preset"]>({ nonce: 0 });
  const openBooking = useCallback((barberId?: string) => {
    setPreset((p) => ({ barberId, nonce: p.nonce + 1 }));
    requestAnimationFrame(() => (document.getElementById(barberId ? "booking-wizard" : "booking"))?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }, []);
  return <BookingCtx.Provider value={{ preset, openBooking }}>{children}</BookingCtx.Provider>;
}

export function useBooking() {
  const c = useContext(BookingCtx);
  if (!c) throw new Error("useBooking outside provider");
  return c;
}

export function BookButton({ barberId, className = "btn-gold", children }: { barberId?: string; className?: string; children: React.ReactNode }) {
  const { openBooking } = useBooking();
  return (
    <button type="button" className={className} onClick={() => openBooking(barberId)}>
      {children}
    </button>
  );
}
