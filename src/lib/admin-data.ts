import { prisma } from "./db";
import type { EdBarber, EdService } from "@/components/dash/AppointmentEditor";

export async function getEditorData(): Promise<{ barbers: EdBarber[]; services: EdService[] }> {
  const [barbers, services] = await Promise.all([
    prisma.barber.findMany({ orderBy: [{ sort: "asc" }, { createdAt: "asc" }], include: { services: { select: { id: true } } } }),
    prisma.service.findMany({ orderBy: [{ sort: "asc" }] }),
  ]);
  return {
    barbers: barbers.map((b) => ({ id: b.id, name: b.name, workDays: b.workDays, serviceIds: b.services.map((s) => s.id) })),
    services: services.map((s) => ({ id: s.id, name: s.name, duration: s.duration, price: s.price })),
  };
}
