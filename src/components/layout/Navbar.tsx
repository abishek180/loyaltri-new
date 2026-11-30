"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Logo } from "./Logo";
import { RegionSwitch } from "./RegionSwitch";
import { AIOrb } from "@/components/assistant/AIOrb";
import { useAssistant } from "@/components/assistant/AssistantProvider";
import { nav, products } from "@/lib/content";
import { regionConfig, type Region } from "@/lib/regions";

type MenuKey = "products" | "solutions" | "resources" | "company";
const menus: { key: MenuKey; label: string }[] = [
  { key: "products", label: "Products" },
  { key: "solutions", label: "Solutions" },
  { key: "resources", label: "Resources" },
  { key: "company", label: "Company" },
];

function FieldMini() {
  return (
    <svg viewBox="0 0 200 110" className="h-full w-full" aria-hidden>
      {[...Array(8)].map((_, i) => (
        <line key={`h${i}`} x1="0" x2="200" y1={i * 15} y2={i * 15} stroke="#fff" strokeOpacity=".06" />
      ))}
      {[...Array(14)].map((_, i) => (
        <line key={`v${i}`} y1="0" y2="110" x1={i * 15} x2={i * 15} stroke="#fff" strokeOpacity=".06" />
      ))}
      <path id="fm-route" d="M10 90 C 50 90, 50 40, 95 45 S 150 85, 190 20" fill="none" stroke="#694BFD" strokeWidth="1.5" strokeDasharray="3 4" />
      <circle r="4" fill="#694BFD">
        <animateMotion dur="5s" repeatCount="indefinite">
          <mpath href="#fm-route" />
        </animateMotion>
      </circle>
      {[
        [10, 90],
        [95, 45],
        [190, 20],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="3" fill="#FF6A3D" />
      ))}
    </svg>
  );
}

export function Navbar({ region }: { region: Region }) {
  const { toggle, open: aiOpen } = useAssistant();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState<MenuKey | null>(null);
  const [mobile, setMobile] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const base = `/${region}`;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menu || !panelRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(panelRef.current, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.35, ease: "expo.out" });
      gsap.from("[data-menu-item]", { opacity: 0, y: 10, stagger: 0.03, duration: 0.4, ease: "expo.out" });
    }, panelRef);
    return () => ctx.revert();
  }, [menu]);

  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
  }, [mobile]);

  const openMenu = (k: MenuKey) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMenu(k);
  };
  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setMenu(null), 140);
  };

  // Switch the pill to a dark skin while a [data-theme="dark"] section sits under it.
  const pathname = usePathname();
  const [onDark, setOnDark] = useState(false);
  useEffect(() => {
    const live = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? live.add(e.target) : live.delete(e.target)));
        setOnDark(live.size > 0);
      },
      { rootMargin: "-30px 0px -94% 0px" },
    );
    document.querySelectorAll('[data-theme="dark"]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  const solid = scrolled || menu;
  const dark = scrolled && onDark && !menu;

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 transition-[padding] duration-500"
      style={{ paddingTop: scrolled ? 10 : 0 }}
      onMouseLeave={scheduleClose}
      onKeyDown={(e) => e.key === "Escape" && setMenu(null)}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <div
        className={`mx-auto flex h-[68px] items-center justify-between gap-4 transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${
          scrolled
            ? `w-[calc(100%-2*var(--gutter))] rounded-[18px] border pr-2 pl-5 shadow-[0_10px_40px_-15px_rgba(14,12,31,.25)] backdrop-blur-md ${
                dark ? "border-white/10 bg-ink/85 text-white [&_.bg-ink.h-px]:bg-white" : "border-ink/8 bg-paper/90"
              }`
            : `w-full px-gutter ${solid ? "bg-paper" : ""}`
        }`}
      >
        <div className="flex items-center gap-8">
          <Link href={base} aria-label="Loyaltri home" className="shrink-0">
            <Logo />
          </Link>
          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center">
              {menus.map((m) => (
                <li key={m.key} onMouseEnter={() => openMenu(m.key)}>
                  <button
                    aria-expanded={menu === m.key}
                    onClick={() => setMenu(menu === m.key ? null : m.key)}
                    className={`rounded-xl px-3.5 py-2 text-[15px] transition-colors ${menu === m.key ? "bg-ink/6" : "hover:bg-ink/5"}`}
                  >
                    {m.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {/* AI trigger */}
          <button
            onClick={toggle}
            aria-label="Ask Loyaltri AI (Ctrl+K)"
            className="ai-border group flex h-11 items-center gap-2.5 rounded-xl bg-ink pr-4 pl-1 text-sm text-white transition-transform hover:scale-[1.03]"
          >
            <AIOrb size={32} active={aiOpen} />
            <span className="hidden sm:inline">Ask Loyaltri</span>
            <kbd className="hidden rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white/60 xl:inline">⌘K</kbd>
          </button>
          <div className="hidden md:block">
            <RegionSwitch region={region} />
          </div>
          <a href="https://web.loyaltri.com/" className="hidden rounded-xl px-3.5 py-2 text-[15px] hover:bg-ink/5 lg:block">
            Login
          </a>
          <a
            href="#demo"
            className="group hidden h-11 items-center gap-2 rounded-xl bg-brand pr-2 pl-5 text-[15px] font-medium text-white transition-colors hover:bg-ink md:flex"
          >
            Book a demo
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-ink text-white transition-all group-hover:rotate-[-45deg] group-hover:bg-brand group-hover:text-white">
              →
            </span>
          </a>
          <button
            className="grid h-11 w-11 place-items-center rounded-xl border border-ink/10 lg:hidden"
            aria-label="Open menu"
            aria-expanded={mobile}
            onClick={() => setMobile(true)}
          >
            <span className="space-y-1.5">
              <span className="block h-px w-5 bg-ink" />
              <span className="block h-px w-5 bg-ink" />
            </span>
          </button>
        </div>
      </div>

      {/* Mega menu */}
      {menu && (
        <div
          ref={panelRef}
          onMouseEnter={() => openMenu(menu)}
          className="absolute inset-x-0 top-full hidden px-gutter pt-2 lg:block"
        >
          <div className="overflow-hidden rounded-[28px] border border-ink/8 bg-white p-3 shadow-[0_30px_80px_-30px_rgba(7,19,21,.35)]">
            {menu === "products" && (
              <div className="grid grid-cols-[1.4fr_1fr] gap-3">
                <ul className="grid grid-cols-2 gap-1">
                  {products
                    .filter((p) => !p.flagship)
                    .map((p) => (
                      <li key={p.slug} data-menu-item>
                        <Link
                          href={`${base}/products/${p.slug}`}
                          onClick={() => setMenu(null)}
                          className="group block rounded-2xl p-5 transition-colors hover:bg-paper"
                        >
                          <div className="mono-label text-ink/40">{p.tag}</div>
                          <div className="mt-2 flex items-center justify-between text-xl font-medium tracking-tight">
                            {p.name}
                            <span className="opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100">→</span>
                          </div>
                          <p className="mt-1 text-sm text-ink/55">{p.headline}</p>
                        </Link>
                      </li>
                    ))}
                </ul>
                <Link
                  data-menu-item
                  href={`${base}/products/field`}
                  onClick={() => setMenu(null)}
                  className="group relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl bg-ink p-6 text-white"
                >
                  <div className="absolute inset-0 opacity-90">
                    <FieldMini />
                  </div>
                  <div className="relative flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-ember" />
                    <span className="mono-label text-white/60">Flagship · Live</span>
                  </div>
                  <div className="relative">
                    <div className="text-3xl font-medium tracking-tight">Loyaltri Field</div>
                    <p className="mt-1 text-white/60">Complete visibility beyond the office.</p>
                  </div>
                </Link>
              </div>
            )}
            {menu === "solutions" && (
              <div className="grid grid-cols-3 gap-3 p-3">
                {nav.solutions.map((g) => (
                  <div key={g.group} data-menu-item className="rounded-2xl bg-paper p-5">
                    <div className="mono-label text-ink/40">{g.group}</div>
                    <ul className="mt-3 space-y-1">
                      {g.items.map((i) => (
                        <li key={i}>
                          <a href="#" className="block py-1 text-lg tracking-tight hover:text-brand-deep">
                            {i}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
            {menu === "resources" && (
              <ul className="grid grid-cols-5 gap-2 p-1">
                {nav.resources.map((r) => (
                  <li key={r.label} data-menu-item>
                    {r.ai ? (
                      <button
                        onClick={() => {
                          setMenu(null);
                          toggle();
                        }}
                        className="ai-border flex h-full w-full flex-col justify-between gap-6 rounded-2xl bg-ink p-5 text-left text-white"
                      >
                        <AIOrb size={36} />
                        <span>
                          <span className="block text-lg font-medium">{r.label}</span>
                          <span className="text-sm text-white/55">{r.note}</span>
                        </span>
                      </button>
                    ) : (
                      <a
                        href={r.href?.startsWith("#") ? `${base}${r.href}` : (r.href ?? "#")}
                        onClick={() => setMenu(null)}
                        className="flex h-full flex-col justify-between gap-6 rounded-2xl bg-paper p-5 transition-colors hover:bg-mist"
                      >
                        <span className="mono-label text-ink/40">0{nav.resources.indexOf(r)}</span>
                        <span>
                          <span className="block text-lg font-medium tracking-tight">{r.label}</span>
                          <span className="text-sm text-ink/55">{r.note}</span>
                        </span>
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {menu === "company" && (
              <div className="grid grid-cols-[1fr_1fr_1fr] gap-3 p-3">
                <ul data-menu-item className="space-y-1">
                  {nav.company.map((c) => (
                    <li key={c.label}>
                      <a href={`${base}${c.href}`} className="block py-1 text-3xl font-medium tracking-tight hover:text-brand-deep">
                        {c.label}
                      </a>
                    </li>
                  ))}
                </ul>
                {(["ae", "in"] as const).map((r) => (
                  <div key={r} data-menu-item className="rounded-2xl bg-paper p-5">
                    <div className="mono-label text-ink/40">HQ · {regionConfig[r].city}</div>
                    <p className="mt-3 text-sm text-ink/70">{regionConfig[r].hq}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile menu */}
      {mobile && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-ink px-gutter pt-4 pb-8 text-white lg:hidden">
          <div className="flex h-[60px] items-center justify-between">
            <Logo />
            <button onClick={() => setMobile(false)} aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-xl border border-white/15">
              ✕
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-8 flex-1 overflow-y-auto">
            <div className="mono-label text-white/40">Products</div>
            <ul className="mt-3 space-y-1">
              {products.map((p) => (
                <li key={p.slug}>
                  <Link href={`${base}/products/${p.slug}`} onClick={() => setMobile(false)} className="flex items-center gap-3 py-1.5 text-4xl font-medium tracking-tight">
                    {p.name}
                    {p.flagship && <span className="h-2 w-2 rounded-full bg-ember" />}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8 grid grid-cols-2 gap-2 text-lg">
              {["Solutions", "HR Toolkit", "Customer stories", "About", "Contact", "Careers"].map((l) => (
                <a key={l} href={l === "HR Toolkit" ? `${base}#toolkit` : "#"} onClick={() => setMobile(false)} className="rounded-2xl bg-white/5 px-4 py-3">
                  {l}
                </a>
              ))}
            </div>
          </nav>
          <div className="mt-6 flex items-center gap-2">
            <RegionSwitch region={region} dark up />
            <a href="https://web.loyaltri.com/" className="flex h-10 items-center rounded-xl border border-white/15 px-4 text-sm">
              Login
            </a>
            <a href="#demo" onClick={() => setMobile(false)} className="ml-auto flex h-12 items-center rounded-xl bg-brand px-6 font-medium text-white">
              Book a demo
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
