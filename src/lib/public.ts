import { prisma } from "./db";
import { parseDays } from "./time";
import type { PublicBarber, PublicService } from "./types";

export async function getPublicData(): Promise<{ barbers: PublicBarber[]; services: PublicService[] }> {
  const [barbers, services] = await Promise.all([
    prisma.barber.findMany({
      where: { active: true },
      orderBy: [{ sort: "asc" }, { createdAt: "asc" }],
      include: { services: { where: { active: true }, select: { id: true } } },
    }),
    prisma.service.findMany({ where: { active: true }, orderBy: [{ sort: "asc" }, { price: "asc" }] }),
  ]);
  return {
    barbers: barbers.map((b) => ({
      id: b.id, name: b.name, specialization: b.specialization, experience: b.experience, phone: b.phone,
      telegram: b.telegram, bio: b.bio, workDays: parseDays(b.workDays), workStart: b.workStart, workEnd: b.workEnd,
      serviceIds: b.services.map((s) => s.id),
    })),
    services: services.map((s) => ({ id: s.id, name: s.name, description: s.description, price: s.price, duration: s.duration })),
  };
}
