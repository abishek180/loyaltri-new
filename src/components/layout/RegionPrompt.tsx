"use client";

import { useEffect, useState } from "react";
import { GEO_COOKIE, REGION_COOKIE, regionConfig, regionForCountry, type Region } from "@/lib/regions";
import { setRegionCookie, useSwitchRegion } from "./RegionSwitch";

function readCookie(name: string) {
  return document.cookie.split("; ").find((c) => c.startsWith(`${name}=`))?.split("=")[1];
}

/** Suggests the visitor's detected region once, and remembers the choice. */
export function RegionPrompt({ region }: { region: Region }) {
  const [suggest, setSuggest] = useState<Region | null>(null);
  const switchTo = useSwitchRegion();

  useEffect(() => {
    if (readCookie(REGION_COOKIE)) return;
    const geo = readCookie(GEO_COOKIE);
    if (!geo) {
      setRegionCookie(region);
      return;
    }
    const detected = regionForCountry(geo);
    if (detected !== region) {
      const t = setTimeout(() => setSuggest(detected), 2500);
      return () => clearTimeout(t);
    }
    setRegionCookie(region);
  }, [region]);

  if (!suggest) return null;
  const s = regionConfig[suggest];

  return (
    <div role="status" className="fixed bottom-4 left-4 z-40 w-[min(380px,calc(100vw-32px))] rounded-3xl bg-ink p-5 text-white shadow-2xl">
      <div className="mono-label text-brand">Region</div>
      <p className="mt-2">
        Looks like you&apos;re in {s.country}. See local pricing, compliance and tools?
      </p>
      <div className="mt-4 flex gap-2">
        <button onClick={() => switchTo(suggest)} className="rounded-full bg-brand px-4 py-2 text-sm font-medium text-white">
          Switch to {s.short}
        </button>
        <button
          onClick={() => {
            setRegionCookie(region);
            setSuggest(null);
          }}
          className="rounded-full border border-white/15 px-4 py-2 text-sm"
        >
          Stay on {regionConfig[region].short}
        </button>
      </div>
    </div>
  );
}
