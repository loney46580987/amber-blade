"use server";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { isValidPhone } from "@/lib/phone";

const STATUSES = ["PENDING", "DONE", "CANCELLED"];

export async function barberSetStatus(id: string, status: string) {
  const s = await requireRole("BARBER");
  if (!STATUSES.includes(status)) return { error: "Неверный статус" };
  const r = await prisma.appointment.updateMany({ where: { id, barberId: s.barberId ?? "" }, data: { status } });
  if (!r.count) return { error: "Запись не найдена" };
  revalidatePath("/barber");
  revalidatePath("/");
  return { ok: true };
}

export async function barberUpdateProfile(_: unknown, fd: FormData) {
  const s = await requireRole("BARBER");
  const name = String(fd.get("name") ?? "").trim();
  const phone = String(fd.get("phone") ?? "").trim();
  const specialization = String(fd.get("specialization") ?? "").trim();
  const telegram = String(fd.get("telegram") ?? "").trim().replace(/^@/, "") || null;
  const bio = String(fd.get("bio") ?? "").trim() || null;
  if (!name) return { error: "Укажите имя" };
  if (!isValidPhone(phone)) return { error: "Проверьте номер телефона" };
  await prisma.barber.update({ where: { id: s.barberId! }, data: { name, phone, specialization, telegram, bio } });
  revalidatePath("/", "layout");
  return { ok: "Профиль сохранён — изменения уже на сайте" };
}

export async function barberChangePassword(_: unknown, fd: FormData) {
  const s = await requireRole("BARBER");
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  if (next.length < 6) return { error: "Новый пароль — минимум 6 символов" };
  const user = await prisma.user.findUnique({ where: { id: s.userId } });
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) return { error: "Текущий пароль неверен" };
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(next, 10) } });
  return { ok: "Пароль изменён" };
}
