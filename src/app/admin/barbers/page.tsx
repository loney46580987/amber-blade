import { prisma } from "@/lib/db";
import { parseDays } from "@/lib/time";
import { BarbersManager } from "./BarbersManager";

export const metadata = { title: "Барберы" };

export default async function BarbersPage() {
  const [barbers, services] = await Promise.all([
    prisma.barber.findMany({ orderBy: [{ sort: "asc" }, { createdAt: "asc" }], include: { user: true, services: { select: { id: true } }, _count: { select: { appointments: true } } } }),
    prisma.service.findMany({ orderBy: { sort: "asc" }, select: { id: true, name: true, active: true } }),
  ]);
  return (
    <div>
      <p className="eyebrow">Администратор</p>
      <BarbersManager
        services={services}
        barbers={barbers.map((b) => ({
          id: b.id, name: b.name, specialization: b.specialization, experience: b.experience, phone: b.phone,
          telegram: b.telegram ?? "", bio: b.bio ?? "", workStart: b.workStart, workEnd: b.workEnd, workDays: parseDays(b.workDays),
          active: b.active, sort: b.sort, login: b.user?.login ?? "", serviceIds: b.services.map((s) => s.id), appts: b._count.appointments,
        }))}
      />
    </div>
  );
}
