import Link from "next/link";
import { SITE } from "@/lib/site";

/** Монограмма «A», перечёркнутая лезвием опасной бритвы. */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden>
      <rect x="2" y="2" width="60" height="60" rx="14" fill="#111215" stroke="#D4A359" strokeWidth="2.5" />
      <path d="M18 46 L32 16 L46 46" stroke="#F5F5F0" strokeWidth="4" strokeLinecap="square" />
      <path d="M12 36 L52 30" stroke="#D4A359" strokeWidth="4" strokeLinecap="round" />
      <circle cx="52" cy="30" r="3" fill="#111215" stroke="#D4A359" strokeWidth="2" />
    </svg>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group flex items-center gap-3" aria-label={SITE.name}>
      <LogoMark className="h-9 w-9 transition-transform duration-300 group-hover:rotate-[-6deg]" />
      <span className="leading-none">
        <span className="block font-display text-lg tracking-[0.18em] text-cream">{SITE.name}</span>
        <span className="block text-[10px] uppercase tracking-[0.42em] text-gold">{SITE.tagline}</span>
      </span>
    </Link>
  );
}
