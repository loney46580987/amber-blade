import { Shell } from "@/components/dash/Shell";
import { AppointmentEditorProvider } from "@/components/dash/AppointmentEditor";
import { requireRole } from "@/lib/auth";
import { getEditorData } from "@/lib/admin-data";
import { nowInShop } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const s = await requireRole("ADMIN");
  const { barbers, services } = await getEditorData();
  return (
    <Shell
      role="Администратор"
      user={s.login}
      links={[
        { href: "/admin", label: "Сводка и расписание" },
        { href: "/admin/appointments", label: "Записи" },
        { href: "/admin/barbers", label: "Барберы" },
        { href: "/admin/services", label: "Услуги и цены" },
      ]}
    >
      <AppointmentEditorProvider barbers={barbers} services={services} today={nowInShop().date}>{children}</AppointmentEditorProvider>
    </Shell>
  );
}
