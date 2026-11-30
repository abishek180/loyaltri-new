"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { formatMoney, regionConfig, type Region } from "@/lib/regions";
import { Eyebrow, Lines, Muted, useReveal } from "@/components/ui/primitives";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Screen = "checkin" | "leave" | "payslip" | "expense";

const actions: { k: Screen; t: string; tab: string; b: string }[] = [
  { k: "checkin", tab: "Check in", t: "Check in on site", b: "Press and hold. Location is verified against the site's geo-fence." },
  { k: "leave", tab: "Leave", t: "Apply for leave", b: "Pick dates, see your balance, and watch it route to your manager." },
  { k: "payslip", tab: "Payslip", t: "Open your payslip", b: "Every component explained. No email to HR needed." },
  { k: "expense", tab: "Expense", t: "Claim an expense", b: "Snap the receipt and the details fill themselves in." },
];

function CheckIn({ region }: { region: Region }) {
  const r = regionConfig[region];
  const ring = useRef<SVGCircleElement>(null);
  const tween = useRef<gsap.core.Tween | null>(null);
  const [state, setState] = useState<"idle" | "holding" | "done">("idle");
  const C = 2 * Math.PI * 54;

  const start = () => {
    if (state === "done") return;
    setState("holding");
    tween.current = gsap.fromTo(
      ring.current,
      { strokeDashoffset: C },
      { strokeDashoffset: 0, duration: 1.1, ease: "power1.inOut", onComplete: () => setState("done") },
    );
  };
  const cancel = () => {
    if (state !== "holding") return;
    tween.current?.kill();
    gsap.to(ring.current, { strokeDashoffset: C, duration: 0.3 });
    setState("idle");
  };

  return (
    <div className="flex h-full flex-col">
      <div className="text-xs text-ink/50">Thursday · Shift A</div>
      <div className="text-xl font-medium tracking-tight">Good morning, {r.people[0].split(" ")[0]}</div>
      <div className="relative mt-4 h-36 overflow-hidden rounded-2xl bg-[#ECE8FF]">
        <svg viewBox="0 0 280 140" className="absolute inset-0 h-full w-full">
          {[30, 70, 110].map((y) => (
            <line key={y} x1="0" x2="280" y1={y} y2={y} stroke="#fff" strokeWidth="6" />
          ))}
          {[60, 140, 220].map((x) => (
            <line key={x} y1="0" y2="140" x1={x} x2={x} stroke="#fff" strokeWidth="6" />
          ))}
          <circle cx="140" cy="70" r="46" fill="#694BFD" fillOpacity=".16" stroke="#694BFD" strokeDasharray="4 4" />
          <circle cx="146" cy="64" r="6" fill={state === "done" ? "#694BFD" : "#FF6A3D"} stroke="#fff" strokeWidth="3" />
        </svg>
        <span className="absolute bottom-2 left-2 rounded-full bg-white px-2 py-0.5 text-[10px]">{r.fieldPlaces[0]} site · 42 m</span>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center">
        <button
          onPointerDown={start}
          onPointerUp={cancel}
          onPointerLeave={cancel}
          onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && start()}
          onKeyUp={cancel}
          aria-label={state === "done" ? "Checked in" : "Press and hold to check in"}
          className="relative grid h-32 w-32 touch-none place-items-center select-none"
        >
          <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
            <circle cx="60" cy="60" r="54" fill="none" stroke="#ECECF3" strokeWidth="6" />
            <circle ref={ring} cx="60" cy="60" r="54" fill="none" stroke="#694BFD" strokeWidth="6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={state === "done" ? 0 : C} />
          </svg>
          <span className={`grid h-24 w-24 place-items-center rounded-full text-sm font-medium transition-colors ${state === "done" ? "bg-brand text-white" : "bg-ink text-white"}`}>
            {state === "done" ? "✓ In" : state === "holding" ? "Hold…" : "Hold"}
          </span>
        </button>
        <p className="mt-3 text-center text-xs text-ink/55">
          {state === "done" ? `Checked in 08:56 · inside geo-fence` : "Press & hold to check in"}
        </p>
        {state === "done" && (
          <button onClick={() => setState("idle")} className="mt-2 text-[11px] text-brand-deep underline">
            Reset
          </button>
        )}
      </div>
    </div>
  );
}

function Leave({ region }: { region: Region }) {
  const r = regionConfig[region];
  const days = ["Mon 8", "Tue 9", "Wed 10", "Thu 11", "Fri 12"];
  const [sel, setSel] = useState<string[]>(["Tue 9", "Wed 10"]);
  const [status, setStatus] = useState<"draft" | "sent" | "approved">("draft");
  useEffect(() => {
    if (status !== "sent") return;
    const t = setTimeout(() => setStatus("approved"), 1800);
    return () => clearTimeout(t);
  }, [status]);
  return (
    <div className="flex h-full flex-col">
      <div className="text-xl font-medium tracking-tight">Apply for leave</div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded-2xl bg-brand/12 p-3">
          <div className="text-[10px] text-ink/50">Annual</div>
          <div className="text-lg font-medium">{(18.5 - (status === "approved" ? sel.length : 0)).toFixed(1)} days</div>
        </div>
        <div className="rounded-2xl bg-paper p-3">
          <div className="text-[10px] text-ink/50">Sick</div>
          <div className="text-lg font-medium">10 days</div>
        </div>
      </div>
      <div className="mt-4 text-xs text-ink/50">December</div>
      <div className="mt-2 grid grid-cols-5 gap-1.5">
        {days.map((d) => {
          const on = sel.includes(d);
          return (
            <button
              key={d}
              disabled={status !== "draft"}
              onClick={() => setSel((s) => (on ? s.filter((x) => x !== d) : [...s, d]))}
              aria-pressed={on}
              className={`rounded-xl py-2 text-center text-[11px] transition-colors ${on ? "bg-ink text-white" : "bg-paper"}`}
            >
              {d.split(" ")[0]}
              <span className="block text-sm font-medium">{d.split(" ")[1]}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 rounded-2xl border border-ink/8 p-3 text-xs text-ink/55">Team calendar: 1 colleague off on Wed. No conflict with critical shifts.</div>
      <div className="mt-auto">
        {status === "draft" ? (
          <button disabled={!sel.length} onClick={() => setStatus("sent")} className="w-full rounded-full bg-brand py-3 text-sm font-medium text-white disabled:opacity-40">
            Send request · {sel.length} day{sel.length === 1 ? "" : "s"}
          </button>
        ) : (
          <div className={`rounded-2xl p-3 text-sm ${status === "approved" ? "bg-brand text-white" : "bg-ink text-white"}`} role="status">
            {status === "sent" ? `Sent to ${r.people[2]} for approval…` : `Approved by ${r.people[2]} ✓`}
            {status === "approved" && (
              <button
                onClick={() => {
                  setStatus("draft");
                  setSel(["Tue 9", "Wed 10"]);
                }}
                className="ml-2 text-xs underline"
              >
                Reset
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Payslip({ region }: { region: Region }) {
  const k = region === "ae" ? 1 : 7.5;
  const parts = region === "ae"
    ? [["Basic", 9000], ["Housing", 4000], ["Transport", 1200], ["Overtime", 640]]
    : [["Basic", 36000], ["HRA", 18000], ["Special allowance", 27000], ["PF (employee)", -4320], ["Income tax", -6150]];
  const net = parts.reduce((a, [, v]) => a + (v as number), 0);
  const ref = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    const o = { v: 0 };
    gsap.to(o, { v: net, duration: 1.2, ease: "expo.out", onUpdate: () => ref.current && (ref.current.textContent = formatMoney(o.v, region)) });
    gsap.from("[data-ps-bar]", { scaleX: 0, transformOrigin: "left", stagger: 0.06, duration: 0.9, ease: "expo.out" });
  }, []);
  void k;
  const max = Math.max(...parts.map(([, v]) => Math.abs(v as number)));
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between">
        <div className="text-xl font-medium tracking-tight">Payslip</div>
        <span className="rounded-full bg-paper px-2.5 py-1 text-[11px]">Nov 2026</span>
      </div>
      <div className="mt-4 rounded-2xl bg-ink p-4 text-white">
        <div className="text-[10px] tracking-widest text-white/50 uppercase">Net pay</div>
        <div className="mt-1 text-3xl font-medium tracking-tight tabular-nums">
          <span ref={ref}>{formatMoney(net, region)}</span>
        </div>
        <div className="mt-1 text-[11px] text-brand">Credited 28 Nov · {region === "ae" ? "via WPS" : "bank transfer"}</div>
      </div>
      <ul className="mt-4 space-y-3">
        {parts.map(([l, v]) => (
          <li key={l as string} className="text-xs">
            <div className="flex justify-between">
              <span className="text-ink/60">{l}</span>
              <span className={`tabular-nums ${(v as number) < 0 ? "text-ember" : ""}`}>{formatMoney(v as number, region)}</span>
            </div>
            <div className="mt-1 h-1 rounded-full bg-ink/6">
              <div data-ps-bar className={`h-full rounded-full ${(v as number) < 0 ? "bg-ember" : "bg-brand"}`} style={{ width: `${(Math.abs(v as number) / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <button className="mt-auto w-full rounded-full border border-ink/10 py-3 text-sm">Download PDF</button>
    </div>
  );
}

function Expense({ region }: { region: Region }) {
  const [state, setState] = useState<"idle" | "scanning" | "read" | "sent">("idle");
  const line = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state !== "scanning") return;
    const tw = gsap.fromTo(line.current, { top: "0%" }, { top: "100%", duration: 0.7, repeat: 2, yoyo: true, ease: "sine.inOut", onComplete: () => setState("read") });
    return () => {
      tw.kill();
    };
  }, [state]);
  const amount = region === "ae" ? 186.5 : 1840;
  return (
    <div className="flex h-full flex-col">
      <div className="text-xl font-medium tracking-tight">New expense</div>
      <div className="relative mt-4 overflow-hidden rounded-2xl bg-paper p-4 font-mono text-[10px] leading-relaxed text-ink/60">
        <div className="text-center font-medium text-ink">{region === "ae" ? "ADNOC STATION 211" : "HP FUEL · KORAMANGALA"}</div>
        <div className="mt-2 flex justify-between"><span>Fuel</span><span>{formatMoney(amount * 0.95, region, 2)}</span></div>
        <div className="flex justify-between"><span>{region === "ae" ? "VAT 5%" : "Service"}</span><span>{formatMoney(amount * 0.05, region, 2)}</span></div>
        <div className="mt-2 flex justify-between border-t border-dashed border-ink/20 pt-2 font-medium text-ink"><span>TOTAL</span><span>{formatMoney(amount, region, 2)}</span></div>
        {state === "scanning" && <div ref={line} className="absolute inset-x-0 h-0.5 bg-brand shadow-[0_0_20px_4px_rgba(105,75,253,.6)]" />}
      </div>
      {(state === "read" || state === "sent") && (
        <dl className="mt-3 space-y-1.5 text-xs">
          {[
            ["Merchant", region === "ae" ? "ADNOC 211" : "HP Fuel"],
            ["Amount", formatMoney(amount, region, 2)],
            ["Category", "Travel · Fuel"],
            ["Policy", "Within limit ✓"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between rounded-xl bg-brand/10 px-3 py-2">
              <dt className="text-ink/55">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="mt-auto">
        {state === "idle" && (
          <button onClick={() => setState("scanning")} className="w-full rounded-full bg-ink py-3 text-sm text-white">
            Scan receipt
          </button>
        )}
        {state === "scanning" && <div className="py-3 text-center text-sm text-ink/55">Reading receipt…</div>}
        {state === "read" && (
          <button onClick={() => setState("sent")} className="w-full rounded-full bg-brand py-3 text-sm font-medium text-white">
            Submit claim
          </button>
        )}
        {state === "sent" && (
          <button onClick={() => setState("idle")} className="w-full rounded-full bg-paper py-3 text-sm" role="status">
            Submitted for approval ✓ · Reset
          </button>
        )}
      </div>
    </div>
  );
}

export function MobileExperience({ region }: { region: Region }) {
  const wrap = useReveal<HTMLElement>();
  const phone = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const railRef = useRef<HTMLSpanElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [step, setStep] = useState(0);
  const stepRef = useRef(0);
  const dirRef = useRef(1);
  const screen = actions[step].k;

  const select = (i: number) => {
    dirRef.current = i >= stepRef.current ? 1 : -1;
    stepRef.current = i;
    setStep(i);
  };

  // Desktop: pin the section and let scroll walk through the four actions.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)", () => {
        stRef.current = ScrollTrigger.create({
          trigger: wrap.current,
          start: "top top",
          end: () => `+=${window.innerHeight * 2.4}`,
          pin: true,
          scrub: true,
          onUpdate: (self) => {
            const p = self.progress * actions.length;
            const s = Math.min(actions.length - 1, Math.floor(p));
            if (s !== stepRef.current) select(s);
            // fill bar on the active action + overall rail
            barRefs.current.forEach((el, i) => el && gsap.set(el, { scaleX: i < s ? 1 : i === s ? Math.min(p - s, 1) : 0 }));
            if (railRef.current) gsap.set(railRef.current, { scaleY: self.progress });
          },
        });
        return () => {
          stRef.current = null;
        };
      });
    },
    { scope: wrap },
  );

  const go = (i: number) => {
    const st = stRef.current;
    if (st) {
      window.scrollTo({ top: st.start + ((i + 0.5) / actions.length) * (st.end - st.start), behavior: "smooth" });
    } else {
      select(i);
    }
  };

  // pointer tilt
  useEffect(() => {
    const el = phone.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rx = gsap.quickTo(el, "rotateX", { duration: 0.8, ease: "power3.out" });
    const ry = gsap.quickTo(el, "rotateY", { duration: 0.8, ease: "power3.out" });
    const sec = wrap.current!;
    const move = (e: PointerEvent) => {
      const r = sec.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 18);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
    };
    const leave = () => {
      rx(0);
      ry(0);
    };
    sec.addEventListener("pointermove", move);
    sec.addEventListener("pointerleave", leave);
    return () => {
      sec.removeEventListener("pointermove", move);
      sec.removeEventListener("pointerleave", leave);
    };
  }, [wrap]);

  // screen transition follows scroll direction
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      screenRef.current,
      { opacity: 0, y: 36 * dirRef.current, scale: 0.98 },
      { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "expo.out" },
    );
  }, [step]);

  return (
    <section
      ref={wrap}
      id="mobile"
      className="relative overflow-hidden bg-paper-2 py-28 lg:flex lg:h-screen lg:min-h-[700px] lg:items-center lg:py-0"
      aria-labelledby="mobile-title"
    >
      <div className="grid w-full items-center gap-14 px-gutter lg:grid-cols-[1fr_auto_0.75fr]">
        <div>
          <Eyebrow index="04">Mobile experience</Eyebrow>
          <Lines className="display-lg mt-6" lines={["Your entire workplace.", <Muted key="m">In your pocket.</Muted>]} />
          <p data-reveal className="mt-6 max-w-md text-lg text-ink/60">
            Scroll to walk through a day in the app, or tap the phone and try it yourself.
          </p>
          <div data-reveal className="mono-label mt-8 hidden items-center gap-3 text-ink/45 lg:flex">
            <span className="tabular-nums text-brand">0{step + 1}</span>
            <span className="h-px w-10 bg-ink/15" />
            <span className="tabular-nums">0{actions.length}</span>
            <span className="ml-2">{actions[step].t}</span>
          </div>
        </div>

        <div className="relative mx-auto [perspective:1400px]">
          <div className="absolute top-1/2 left-1/2 h-[120%] w-[160%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/25 blur-[80px]" aria-hidden />
          <div
            ref={phone}
            className="relative h-[min(640px,78vh)] w-[min(312px,38vh)] rounded-[52px] bg-ink p-[11px] shadow-[0_60px_120px_-30px_rgba(14,12,31,.55)] [transform-style:preserve-3d] max-lg:h-[640px] max-lg:w-[312px]"
          >
            <div className="relative h-full w-full overflow-hidden rounded-[42px] bg-white">
              <div className="flex items-center justify-between px-7 pt-3.5 text-[11px] font-medium">
                <span>9:41</span>
                <span className="absolute top-2.5 left-1/2 h-7 w-24 -translate-x-1/2 rounded-full bg-ink" />
                <span>●●● ▮</span>
              </div>
              <div ref={screenRef} className="h-[calc(100%-110px)] px-5 pt-6 text-ink">
                {screen === "checkin" && <CheckIn region={region} />}
                {screen === "leave" && <Leave region={region} />}
                {screen === "payslip" && <Payslip region={region} />}
                {screen === "expense" && <Expense region={region} />}
              </div>
              <nav className="absolute inset-x-3 bottom-3 grid grid-cols-4 rounded-[28px] bg-paper p-1.5" aria-label="App tabs">
                {actions.map((a, i) => (
                  <button
                    key={a.k}
                    onClick={() => go(i)}
                    aria-pressed={screen === a.k}
                    className={`rounded-[22px] py-2.5 text-[10px] transition-colors ${screen === a.k ? "bg-ink text-white" : "text-ink/55"}`}
                  >
                    {a.tab}
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </div>

        <div className="relative">
          {/* overall progress rail */}
          <span className="absolute top-2 bottom-2 -left-4 hidden w-px bg-ink/10 lg:block" aria-hidden>
            <span ref={railRef} className="block h-full w-full origin-top scale-y-0 bg-brand" />
          </span>
          <ul className="space-y-2" aria-label="Actions in the app">
            {actions.map((a, i) => {
              const on = i === step;
              return (
                <li key={a.k} data-reveal data-delay={String(i * 0.06)}>
                  <button
                    onClick={() => go(i)}
                    aria-pressed={on}
                    className={`group relative w-full overflow-hidden rounded-3xl p-5 text-left transition-all duration-500 ${on ? "bg-ink text-white" : "hover:bg-white"}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-medium tracking-tight">{a.t}</span>
                      <span className={`mono-label ${on ? "text-brand-200" : "text-ink/35"}`}>0{i + 1}</span>
                    </div>
                    <div className={`grid transition-[grid-template-rows] duration-500 ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr] lg:grid-rows-[1fr]"}`}>
                      <p className={`overflow-hidden text-sm ${on ? "text-white/60" : "text-ink/50"}`}>
                        <span className="block pt-1">{a.b}</span>
                      </p>
                    </div>
                    {/* per-step fill bar (driven by scroll on desktop) */}
                    <span className="absolute inset-x-5 bottom-0 hidden h-[3px] overflow-hidden rounded-full bg-transparent lg:block" aria-hidden>
                      <span
                        ref={(el) => {
                          barRefs.current[i] = el;
                        }}
                        className="block h-full w-full origin-left scale-x-0 rounded-full bg-brand"
                      />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
