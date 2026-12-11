import { Shell } from "@/components/dash/Shell";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function BarberLayout({ children }: { children: React.ReactNode }) {
  const s = await requireRole("BARBER");
  const b = await prisma.barber.findUnique({ where: { id: s.barberId ?? "" } });
  return (
    <Shell role="Барбер" user={b?.name ?? s.login} links={[{ href: "/barber", label: "Мои записи" }, { href: "/barber/profile", label: "Профиль" }]}>
      {children}
    </Shell>
  );
}
