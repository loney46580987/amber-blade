/** Фото-плейсхолдер барбера: силуэт + инициалы на графитовом фоне. */
export function Avatar({ name, className = "", compact = false }: { name: string; className?: string; compact?: boolean }) {
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("");
  if (compact)
    return (
      <div className={`grid place-items-center bg-gradient-to-br from-[#2a2d33] to-[#16171a] font-display tracking-wider text-gold ${className}`}>{initials}</div>
    );
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-[#24272c] to-[#141518] ${className}`}>
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id="sil" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a3d44" />
            <stop offset="1" stopColor="#1d1f23" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="78" r="34" fill="url(#sil)" />
        <path d="M30 200c4-44 34-70 70-70s66 26 70 70z" fill="url(#sil)" />
        <path d="M66 70c2-24 18-36 34-36s32 12 34 36c-8-10-20-14-34-14s-26 4-34 14z" fill="#0f1012" opacity=".7" />
      </svg>
      <span className="absolute bottom-3 right-3 rounded-md bg-ink/80 px-2 py-1 font-display text-sm tracking-widest text-gold">
        {initials}
      </span>
    </div>
  );
}
