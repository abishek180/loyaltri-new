export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M16 6.5 25.5 23H6.5Z" fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="16" cy="6.5" r="4.2" fill="#694BFD" />
      <circle cx="6.5" cy="23" r="4.2" fill="currentColor" />
      <circle cx="25.5" cy="23" r="4.2" fill="currentColor" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark />
      <span className="text-[22px] font-semibold tracking-[-0.045em]">loyaltri</span>
    </span>
  );
}
