"use server";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { isValidPhone } from "@/lib/phone";
import { isIntervalFree } from "@/lib/slots";
import { isValidDate, timeToMin } from "@/lib/time";

type Result = { ok?: boolean; error?: string };

function refresh() {
  revalidatePath("/", "layout");
}

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/* ───────── Барберы ───────── */

export async function saveBarber(fd: FormData): Promise<Result> {
  await requireRole("ADMIN");
  const id = str(fd, "id") || null;
  const name = str(fd, "name");
  const login = str(fd, "login").toLowerCase();
  const password = str(fd, "password");
  const phone = str(fd, "phone");
  const workStart = timeToMin(str(fd, "workStart") || "10:00");
  const workEnd = timeToMin(str(fd, "workEnd") || "20:00");
  const workDays = fd.getAll("workDays").map(String).join(",");
  const serviceIds = fd.getAll("services").map(String);

  if (!name) return { error: "Укажите имя" };
  if (!isValidPhone(phone)) return { error: "Проверьте номер телефона" };
  if (!/^[a-z0-9_.-]{3,32}$/.test(login)) return { error: "Логин: 3–32 символа, латиница, цифры, _ . -" };
  if (!id && password.length < 6) return { error: "Пароль — минимум 6 символов" };
  if (password && password.length < 6) return { error: "Пароль — минимум 6 символов" };
  if (workEnd <= workStart) return { error: "Конец смены должен быть позже начала" };

  const data = {
    name,
    phone,
    specialization: str(fd, "specialization"),
    experience: Math.max(0, Number(str(fd, "experience")) || 0),
    telegram: str(fd, "telegram").replace(/^@/, "") || null,
    bio: str(fd, "bio") || null,
    workStart,
    workEnd,
    workDays,
    active: fd.get("active") === "on",
    sort: Number(str(fd, "sort")) || 0,
  };

  const loginOwner = await prisma.user.findUnique({ where: { login }, include: { barber: true } });
  if (loginOwner && loginOwner.barber?.id !== id) return { error: "Такой логин уже занят" };

  if (id) {
    const b = await prisma.barber.findUnique({ where: { id } });
    if (!b) return { error: "Барбер не найден" };
    let userId = b.userId;
    if (userId) {
      await prisma.user.update({
        where: { id: userId },
        data: { login, ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}) },
      });
    } else {
      if (!password) return { error: "Задайте пароль для входа мастера" };
      userId = (await prisma.user.create({ data: { login, role: "BARBER", passwordHash: await bcrypt.hash(password, 10) } })).id;
    }
    await prisma.barber.update({ where: { id }, data: { ...data, userId, services: { set: serviceIds.map((s) => ({ id: s })) } } });
  } else {
    const user = await prisma.user.create({ data: { login, role: "BARBER", passwordHash: await bcrypt.hash(password, 10) } });
    await prisma.barber.create({ data: { ...data, userId: user.id, services: { connect: serviceIds.map((s) => ({ id: s })) } } });
  }
  refresh();
  return { ok: true };
}

export async function deleteBarber(id: string): Promise<Result> {
  await requireRole("ADMIN");
  const b = await prisma.barber.findUnique({ where: { id } });
  if (!b) return { error: "Не найден" };
  await prisma.barber.delete({ where: { id } }); // записи удаляются каскадно
  if (b.userId) await prisma.user.delete({ where: { id: b.userId } }).catch(() => {});
  refresh();
  return { ok: true };
}

/* ───────── Услуги ───────── */

export async function saveService(fd: FormData): Promise<Result> {
  await requireRole("ADMIN");
  const id = str(fd, "id") || null;
  const name = str(fd, "name");
  const price = Number(str(fd, "price"));
  const duration = Number(str(fd, "duration"));
  if (!name) return { error: "Укажите название" };
  if (!Number.isFinite(price) || price < 0) return { error: "Неверная цена" };
  if (!Number.isInteger(duration) || duration < 10 || duration > 480) return { error: "Длительность: 10–480 минут" };
  const data = { name, price: Math.round(price), duration, description: str(fd, "description") || null, active: fd.get("active") === "on", sort: Number(str(fd, "sort")) || 0 };
  if (id) await prisma.service.update({ where: { id }, data });
  else {
    const all = await prisma.barber.findMany({ select: { id: true } });
    await prisma.service.create({ data: { ...data, barbers: { connect: all } } }); // новая услуга сразу у всех мастеров
  }
  refresh();
  return { ok: true };
}

export async function deleteService(id: string): Promise<Result & { archived?: boolean }> {
  await requireRole("ADMIN");
  const used = await prisma.appointment.count({ where: { serviceId: id } });
  if (used) {
    await prisma.service.update({ where: { id }, data: { active: false } });
    refresh();
    return { ok: true, archived: true };
  }
  await prisma.service.delete({ where: { id } });
  refresh();
  return { ok: true };
}

/* ───────── Записи ───────── */

export async function saveAppointment(fd: FormData): Promise<Result> {
  await requireRole("ADMIN");
  const id = str(fd, "id") || null;
  const barberId = str(fd, "barberId");
  const serviceId = str(fd, "serviceId");
  const date = str(fd, "date");
  const time = str(fd, "time");
  const clientName = str(fd, "clientName");
  const clientPhone = str(fd, "clientPhone");
  const status = str(fd, "status") || "PENDING";
  if (!clientName) return { error: "Укажите имя клиента" };
  if (!isValidPhone(clientPhone)) return { error: "Проверьте телефон клиента" };
  if (!isValidDate(date) || !/^\d{1,2}:\d{2}$/.test(time)) return { error: "Укажите дату и время" };
  if (!["PENDING", "DONE", "CANCELLED"].includes(status)) return { error: "Неверный статус" };

  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  const barber = await prisma.barber.findUnique({ where: { id: barberId } });
  if (!service || !barber) return { error: "Выберите мастера и услугу" };

  const start = timeToMin(time);
  const end = start + service.duration;
  if (status !== "CANCELLED" && !(await isIntervalFree(barberId, date, start, end, id ?? undefined))) {
    return { error: "У мастера уже есть запись на это время" };
  }
  const prev = id ? await prisma.appointment.findUnique({ where: { id } }) : null;
  const data = {
    barberId, serviceId, date, start, end, clientName, clientPhone, status,
    comment: str(fd, "comment") || null,
    // цену фиксируем при создании или смене услуги
    price: prev && prev.serviceId === serviceId ? prev.price : service.price,
  };
  if (id) await prisma.appointment.update({ where: { id }, data });
  else await prisma.appointment.create({ data });
  refresh();
  return { ok: true };
}

export async function setAppointmentStatus(id: string, status: string): Promise<Result> {
  await requireRole("ADMIN");
  if (!["PENDING", "DONE", "CANCELLED"].includes(status)) return { error: "Неверный статус" };
  await prisma.appointment.update({ where: { id }, data: { status } });
  refresh();
  return { ok: true };
}

export async function deleteAppointment(id: string): Promise<Result> {
  await requireRole("ADMIN");
  await prisma.appointment.delete({ where: { id } });
  refresh();
  return { ok: true };
}
