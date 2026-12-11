import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LogoMark } from "@/components/Logo";
import { SITE } from "@/lib/site";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Вход для персонала" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const s = await getSession();
  if (s) redirect(s.role === "ADMIN" ? "/admin" : "/barber");
  const { next } = await searchParams;
  return (
    <main className="relative z-10 flex min-h-dvh items-center justify-center p-5">
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-80 w-80 -translate-x-1/2 rounded-full bg-gold/10 blur-[100px]" />
      <div className="relative w-full max-w-sm">
        <Link href="/" className="mx-auto mb-8 flex w-fit flex-col items-center gap-3">
          <LogoMark className="h-14 w-14" />
          <span className="font-display text-xl tracking-[0.2em]">{SITE.name}</span>
        </Link>
        <div className="card p-6 sm:p-8">
          <h1 className="font-display text-2xl uppercase tracking-wide">Вход для персонала</h1>
          <p className="mt-1 text-sm text-cream-dim">Администратор или барбер</p>
          <LoginForm next={next} />
        </div>
        <Link href="/" className="mt-6 block text-center text-sm text-cream-mute transition hover:text-gold">← На сайт</Link>
      </div>
    </main>
  );
}
