"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks({ links }: { links: { href: string; label: string }[] }) {
  const path = usePathname();
  return (
    <nav className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6">
      {links.map((l) => {
        const active = l.href === path || (l.href !== links[0].href && path.startsWith(l.href));
        return (
          <Link key={l.href} href={l.href} className={`relative shrink-0 px-3 py-3 text-sm transition ${active ? "text-gold" : "text-cream-dim hover:text-cream"}`}>
            {l.label}
            {active && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-gold" />}
          </Link>
        );
      })}
    </nav>
  );
}
