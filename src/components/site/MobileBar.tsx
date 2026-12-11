"use client";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { SITE } from "@/lib/site";
import { telHref } from "@/lib/format";
import { PhoneIcon } from "../Icons";
import { BookButton } from "./BookingContext";

/** Липкая панель внизу экрана на смартфонах: «Записаться» всегда под большим пальцем. */
export function MobileBar() {
  const { scrollY } = useScroll();
  const [show, setShow] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => {
    const booking = document.getElementById("booking");
    const r = booking?.getBoundingClientRect();
    const inBooking = r ? r.top < window.innerHeight * 0.6 && r.bottom > 0 : false;
    setShow(y > 500 && !inBooking);
  });
  return (
    <motion.div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line/60 bg-ink/90 p-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-xl sm:hidden"
      initial={false}
      animate={{ y: show ? 0 : 110 }}
      transition={{ type: "spring", damping: 26, stiffness: 300 }}
    >
      <div className="flex gap-2">
        <a href={telHref(SITE.phone)} className="btn-ghost w-14 px-0" aria-label="Позвонить"><PhoneIcon /></a>
        <BookButton className="btn-gold flex-1">Записаться онлайн</BookButton>
      </div>
    </motion.div>
  );
}
