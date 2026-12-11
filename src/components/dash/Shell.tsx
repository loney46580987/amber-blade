import Link from "next/link";
import { logoutAction } from "@/actions/auth";
import { Logo } from "../Logo";
import { NavLinks } from "./NavLinks";

export function Shell({
  role, user, links, children,
}: { role: string; user: string; links: { href: string; label: string }[]; children: React.ReactNode }) {
  return (
    <div className="relative z-10 min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-line/60 bg-ink/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo href={links[0].href} />
          <div className="flex items-center gap-3">
            <div className="hidden text-right text-xs leading-tight sm:block">
              <div className="text-cream">{user}</div>
              <div className="uppercase tracking-widest text-gold">{role}</div>
            </div>
            <Link href="/" className="btn-ghost btn-sm hidden sm:inline-flex" target="_blank">Сайт ↗</Link>
            <form action={logoutAction}><button className="btn-ghost btn-sm">Выйти</button></form>
          </div>
        </div>
        <NavLinks links={links} />
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
    </div>
  );
}
