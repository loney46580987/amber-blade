import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isValidPhone } from "@/lib/phone";
import { getSlots } from "@/lib/slots";
import { addDays, isValidDate, nowInShop } from "@/lib/time";
import type { BookingResult } from "@/lib/types";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Некорректный запрос" }, { status: 400 });
  }
  const barberId = String(body.barberId ?? "");
  const serviceId = String(body.serviceId ?? "");
  const date = String(body.date ?? "");
  const start = Number(body.start);
  const clientName = String(body.clientName ?? "").trim().slice(0, 60);
  const clientPhone = String(body.clientPhone ?? "").trim().slice(0, 30);
  const comment = String(body.comment ?? "").trim().slice(0, 500) || null;

  if (!clientName) return NextResponse.json({ error: "Укажите имя" }, { status: 400 });
  if (!isValidPhone(clientPhone)) return NextResponse.json({ error: "Проверьте номер телефона" }, { status: 400 });
  if (!isValidDate(date) || !Number.isInteger(start)) return NextResponse.json({ error: "Выберите дату и время" }, { status: 400 });
  const today = nowInShop().date;
  if (date < today || date > addDays(today, 60)) return NextResponse.json({ error: "Дата недоступна" }, { status: 400 });

  const [barber, service] = await Promise.all([
    prisma.barber.findFirst({ where: { id: barberId, active: true, services: { some: { id: serviceId } } } }),
    prisma.service.findFirst({ where: { id: serviceId, active: true } }),
  ]);
  if (!barber || !service) return NextResponse.json({ error: "Мастер не оказывает эту услугу" }, { status: 400 });

  try {
    const appt = await prisma.$transaction(async (tx) => {
      // повторная проверка слота внутри транзакции — защита от двойной записи
      const { slots } = await getSlots({ barberId, date, duration: service.duration, db: tx });
      if (!slots.find((s) => s.start === start && s.free)) throw new Error("SLOT_TAKEN");
      return tx.appointment.create({
        data: {
          barberId, serviceId, date, start, end: start + service.duration,
          clientName, clientPhone, comment, price: service.price,
        },
      });
    });
    const result: BookingResult = {
      id: appt.id, barberName: barber.name, barberPhone: barber.phone, serviceName: service.name,
      price: service.price, duration: service.duration, date, start, clientName,
    };
    return NextResponse.json(result, { status: 201 });
  } catch (e) {
    if (e instanceof Error && e.message === "SLOT_TAKEN") {
      return NextResponse.json({ error: "Это время только что заняли. Выберите другое.", code: "SLOT_TAKEN" }, { status: 409 });
    }
    console.error(e);
    return NextResponse.json({ error: "Не удалось создать запись" }, { status: 500 });
  }
}
