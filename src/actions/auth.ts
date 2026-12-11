"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { createSession, destroySession } from "@/lib/auth";

export async function loginAction(_: { error?: string } | undefined, fd: FormData) {
  const login = String(fd.get("login") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const next = String(fd.get("next") ?? "");
  if (!login || !password) return { error: "Введите логин и пароль" };

  const user = await prisma.user.findUnique({ where: { login }, include: { barber: true } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return { error: "Неверный логин или пароль" };
  if (user.role === "BARBER" && (!user.barber || !user.barber.active)) return { error: "Аккаунт мастера отключён" };

  await createSession({ userId: user.id, role: user.role as "ADMIN" | "BARBER", barberId: user.barber?.id ?? null, login: user.login });
  const home = user.role === "ADMIN" ? "/admin" : "/barber";
  redirect(next.startsWith(home) ? next : home);
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
