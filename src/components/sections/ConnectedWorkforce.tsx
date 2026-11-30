"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useInView } from "@/components/three/useInView";
import { Eyebrow, Muted, useReveal } from "@/components/ui/primitives";
import { Icon, type IconName } from "@/components/ui/icons";
import { regionConfig, type Region } from "@/lib/regions";

const loadHRKeys = () => import("@/components/three/HRKeys");
const HRKeys = dynamic(loadHRKeys, { ssr: false });

type Effect = [IconName, string, string];

function effects(id: string, region: Region): { title: string; by: string; list: Effect[] } {
  const r = regionConfig[region];
  const [a, b, c, d] = r.people;
  const map: Record<string, { title: string; by: string; list: Effect[] }> = {
    leave: {
      title: `Leave approved for ${b}`,
      by: `${c} · Manager`,
      list: [
        ["calendar", "Team calendar", "Dec 9–11 blocked, cover suggested"],
        ["clock", "Attendance", "Marked as paid leave, not absent"],
        ["wallet", "Payroll", "No deduction. Balance now 15.5 days"],
        ["phone", "Mobile app", `${b.split(" ")[0]} notified instantly`],
      ],
    },
    payroll: {
      title: "November payroll approved",
      by: `${b} · Finance`,
      list: [
        ["clock", "Attendance", "Locked for 214 employees"],
        ["receipt", "Claims", "38 approved expenses included"],
        ["file", region === "ae" ? "WPS file" : "Bank file", "Generated and ready to upload"],
        ["phone", "Payslips", "Published to every phone"],
      ],
    },
    checkin: {
      title: `${d} checked in on site`,
      by: `${d} · Field`,
      list: [
        ["pin", "Geo-fence", `Inside ${r.fieldPlaces[1]} site, 38 m`],
        ["clock", "Shift", "On time for Shift A"],
        ["route", "Field map", "Visit 3 of 5 started"],
        ["wallet", "Payroll", "Field allowance accrued"],
      ],
    },
    hire: {
      title: "Shortlist ready for Field Sales",
      by: "AI Recruitment",
      list: [
        ["briefcase", "Job boards", "128 applicants parsed"],
        ["sparkle", "AI match", "9 candidates above 80%"],
        ["calendar", "Interviews", "Slots sent to the panel"],
        ["users", "Hiring team", `${c} and ${a} notified`],
      ],
    },
    onboard: {
      title: `${d} is ready for day one`,
      by: `${a} · HR`,
      list: [
        ["file", "Documents", "Contract signed on the phone"],
        ["shield", "Verification", region === "ae" ? "Emirates ID and visa checked" : "PAN and Aadhaar verified"],
        ["briefcase", "IT", "Laptop and access requested"],
        ["users", "Team", "Buddy assigned, welcome posted"],
      ],
    },
    payslip: {
      title: "Payslip opened in the app",
      by: `${b} · Employee`,
      list: [
        ["wallet", "Breakdown", "Every component explained"],
        ["file", "PDF", "Downloaded for a bank loan"],
        ["users", "HR inbox", "Zero emails asking 'where is my payslip'"],
      ],
    },
    claim: {
      title: "Fuel receipt claimed",
      by: `${d} · Field`,
      list: [
        ["receipt", "Receipt", "Amount, merchant and VAT read automatically"],
        ["shield", "Policy", "Within the travel limit"],
        ["check", "Approval", `Routed to ${c}`],
        ["wallet", "Payroll", "Reimbursed in this month's run"],
      ],
    },
    visit: {
      title: "6 visits planned for tomorrow",
      by: `${c} · Ops`,
      list: [
        ["route", "Routes", "Assigned by territory and distance"],
        ["phone", "Field app", "Each rep sees their day"],
        ["pin", "Check-ins", "Geo-verified at every stop"],
      ],
    },
    review: {
      title: "Q4 review completed",
      by: `${c} · Manager`,
      list: [
        ["chart", "Goals", "3 of 3 achieved"],
        ["users", "Feedback", "Peer notes attached"],
        ["wallet", "Payroll", "Increment effective January"],
      ],
    },
    docs: {
      title: "3 documents expiring soon",
      by: "Core HR",
      list: [
        ["file", region === "ae" ? "Residence visas" : "Contracts", "Expire within 21 days"],
        ["bell", "Reminders", "Employees and HR notified"],
        ["check", "Renewal", "Tasks created with owners"],
      ],
    },
    ask: {
      title: "\"Who's on leave tomorrow?\"",
      by: "Loyaltri AI",
      list: [
        ["sparkle", "Answer", `${b}, ${c} and 2 others`],
        ["calendar", "Coverage", "Shift B is one person short"],
        ["users", "Suggestion", `Ask ${a} to swap with Shift A`],
      ],
    },
  };
  return map[id] ?? map.leave;
}

const DEMO = ["leave", "payroll", "checkin", "claim", "hire", "ask"];

export function ConnectedWorkforce({ region }: { region: Region }) {
  const wrap = useReveal<HTMLElement>();
  const { ref: sceneRef, near, visible } = useInView<HTMLDivElement>("1400px");
  const [pressed, setPressed] = useState<string | null>(null);
  const [keysReady, setKeysReady] = useState(false);
  const [current, setCurrent] = useState("leave");
  const [cursors, setCursors] = useState(["leave", "payroll", "checkin"]);
  const manual = useRef(0);
  const listRef = useRef<HTMLUListElement>(null);

  // Fetch the 3D bundle while the browser is idle, so the keys are ready before you scroll to them.
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const start = () => void loadHRKeys();
    // timeout: continuous animations (the hero ribbon) can otherwise starve the idle callback
    if (w.requestIdleCallback) w.requestIdleCallback(start, { timeout: 2500 });
    else setTimeout(start, 1500);
  }, []);

  const press = useCallback((id: string, fromUser = false) => {
    if (fromUser) manual.current = Date.now();
    setPressed(id);
    setCurrent(id);
    setTimeout(() => setPressed((p) => (p === id ? null : p)), 220);
  }, []);

  // Teammates "press" keys on their own until the visitor takes over.
  useEffect(() => {
    if (!visible || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0;
    const id = setInterval(() => {
      if (Date.now() - manual.current < 9000) return;
      i = (i + 1) % DEMO.length;
      const k = DEMO[i];
      setCursors((c) => {
        const n = [...c];
        n[i % 3] = k;
        return n;
      });
      setTimeout(() => press(k), 900);
    }, 3200);
    return () => clearInterval(id);
  }, [visible, press]);

  useEffect(() => {
    if (!listRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(listRef.current.children, { x: -16, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.08, duration: 0.6, ease: "expo.out" });
  }, [current]);

  const e = effects(current, region);

  return (
    <section ref={wrap} id="layers" className="relative py-24 lg:py-32" aria-labelledby="cw-title">
      <div className="mx-[calc(var(--gutter)/2)] overflow-hidden rounded-[clamp(24px,3vw,48px)] bg-gradient-to-b from-brand-50 to-[#ECE8FF]">
        <div className="grid items-center gap-6 px-[calc(var(--gutter)/2+var(--gutter)/2)] py-16 lg:grid-cols-[0.85fr_1.15fr] lg:py-20">
          <div>
            <Eyebrow index="02">Connected workforce</Eyebrow>
            <h2 id="cw-title" className="display-md mt-6">
              Press one key. <Muted>Everything else updates.</Muted>
            </h2>
            <p data-reveal className="mt-5 max-w-md text-lg text-ink/55">
              Loyaltri isn&apos;t five tools glued together. Every action lands in attendance, payroll, the app and reports at the same moment. Try a key.
            </p>

            <div data-reveal className="mt-8 rounded-[28px] bg-white p-5 shadow-[0_30px_60px_-35px_rgba(14,12,31,.35)]" aria-live="polite">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-lg font-semibold tracking-[-0.02em]">{e.title}</div>
                  <div className="text-sm text-ink/45">by {e.by}</div>
                </div>
                <span className="mono-label shrink-0 rounded-full bg-brand-50 px-2.5 py-1 !text-[10px] text-brand-deep">0.3 s</span>
              </div>
              <ul ref={listRef} className="mt-4 space-y-2">
                {e.list.map(([ic, k, v]) => (
                  <li key={k} className="flex items-center gap-3 rounded-2xl bg-paper px-3 py-2.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-white">
                      <Icon name={ic} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">{k}</span>
                      <span className="block truncate text-sm text-ink/50">{v}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div
            ref={sceneRef}
            data-keys-ready={keysReady || undefined}
            className={`relative h-[46vh] min-h-[360px] transition-[opacity,transform] duration-700 ease-out lg:h-[640px] ${keysReady ? "opacity-100" : "translate-y-4 opacity-0"}`}
          >
            {near && <HRKeys active={visible} pressed={pressed} onPress={(id) => press(id, true)} cursors={cursors} onReady={() => setKeysReady(true)} />}
          </div>
        </div>
      </div>
    </section>
  );
}
