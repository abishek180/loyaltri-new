"use client";

/** The Loyaltri intelligence mark: a spinning spectrum core with a soft halo. */
export function AIOrb({ size = 28, active = false }: { size?: number; active?: boolean }) {
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }} aria-hidden>
      <span className={`ai-orb absolute inset-0 rounded-full blur-[6px] transition-opacity ${active ? "opacity-90" : "opacity-60"}`} />
      <span className="ai-orb absolute inset-[2px] rounded-full" />
      <span className="absolute inset-[22%] rounded-full bg-ink/85" />
      <svg viewBox="0 0 24 24" className="relative h-[46%] w-[46%] text-white" fill="currentColor">
        <path d="M12 2c.6 4.9 3.1 7.4 8 8-4.9.6-7.4 3.1-8 8-.6-4.9-3.1-7.4-8-8 4.9-.6 7.4-3.1 8-8Z" />
      </svg>
    </span>
  );
}
