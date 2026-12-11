import { prisma } from "@/lib/db";
import { ServicesManager } from "./ServicesManager";

export const metadata = { title: "Услуги и цены" };

export default async function ServicesPage() {
  const services = await prisma.service.findMany({ orderBy: [{ sort: "asc" }], include: { _count: { select: { barbers: true, appointments: true } } } });
  return (
    <div>
      <p className="eyebrow">Администратор</p>
      <ServicesManager
        services={services.map((s) => ({ id: s.id, name: s.name, description: s.description ?? "", price: s.price, duration: s.duration, active: s.active, sort: s.sort, barbers: s._count.barbers, appts: s._count.appointments }))}
      />
    </div>
  );
}
