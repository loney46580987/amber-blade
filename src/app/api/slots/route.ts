import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSlots } from "@/lib/slots";
import { isValidDate } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const barberId = sp.get("barberId");
  const serviceId = sp.get("serviceId");
  const date = sp.get("date");
  const exclude = sp.get("exclude") ?? undefined;
  if (!barberId || !serviceId || !isValidDate(date)) {
    return NextResponse.json({ error: "Неверные параметры" }, { status: 400 });
  }
  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service) return NextResponse.json({ error: "Услуга не найдена" }, { status: 404 });
  const res = await getSlots({ barberId, date, duration: service.duration, excludeAppointmentId: exclude });
  return NextResponse.json(res, { headers: { "Cache-Control": "no-store" } });
}
