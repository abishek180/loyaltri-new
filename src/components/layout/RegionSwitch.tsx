"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { REGIONS, REGION_COOKIE, regionConfig, type Region } from "@/lib/regions";

export function setRegionCookie(region: Region) {
  document.cookie = `${REGION_COOKIE}=${region}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
}

export function useSwitchRegion() {
  const router = useRouter();
  const pathname = usePathname();
  return (to: Region) => {
    setRegionCookie(to);
    const rest = pathname.replace(/^\/(in|ae)(?=\/|$)/, "");
    router.push(`/${to}${rest}`);
  };
}

export function RegionSwitch({ region, dark = false, up = false }: { region: Region; dark?: boolean; up?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const switchTo = useSwitchRegion();

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Region: ${regionConfig[region].country}. Change region`}
        onClick={() => setOpen((v) => !v)}
        className={`flex h-10 items-center gap-1.5 rounded-xl border px-3 text-sm transition-colors ${
          dark ? "border-white/15 text-white/80 hover:bg-white/10" : "border-ink/10 hover:bg-ink/5"
        }`}
      >
        <span className="mono-label !text-[11px]">{regionConfig[region].short}</span>
        <svg viewBox="0 0 10 10" className={`h-2.5 w-2.5 transition-transform ${open ? "rotate-180" : ""}`}>
          <path d="M1 3.5 5 7l4-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label="Choose region"
          className={`absolute right-0 z-50 w-56 overflow-hidden rounded-2xl border p-1.5 shadow-xl ${
            up ? "bottom-12" : "top-12"
          } ${dark ? "border-white/10 bg-ink-2 text-white" : "border-ink/10 bg-white text-ink"}`}
        >
          {REGIONS.map((r) => (
            <li key={r}>
              <button
                role="option"
                aria-selected={r === region}
                onClick={() => {
                  setOpen(false);
                  if (r !== region) switchTo(r);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm ${
                  dark ? "hover:bg-white/10" : "hover:bg-ink/5"
                }`}
              >
                <span>{regionConfig[r].country}</span>
                <span className="mono-label opacity-50">{r === region ? "●" : regionConfig[r].currency}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
