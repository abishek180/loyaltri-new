"use client";

import { useEffect, useId, useRef, useState } from "react";
import gsap from "gsap";
import { formatMoney, type Region } from "@/lib/regions";
import {
  indiaGratuity,
  indiaGratuityRule,
  indiaTakeHome,
  indiaTakeHomeRule,
  leaveBalance,
  leaveBalanceRule,
  uaeGratuity,
  uaeGratuityRule,
  uaeLeaveSalary,
  uaeLeaveSalaryRule,
  type RuleMeta,
} from "@/lib/hr-rules";
import type { ToolId } from "@/lib/assistant-knowledge";

export const toolMeta: Record<ToolId, { name: string; blurb: string; region: Region | "both"; rule: RuleMeta; product: string }> = {
  "ae-gratuity": { name: "Gratuity Calculator", blurb: "End-of-service benefit under UAE Labour Law.", region: "ae", rule: uaeGratuityRule, product: "payroll" },
  "ae-leave-salary": { name: "Leave Salary Calculator", blurb: "What annual leave or encashment pays.", region: "ae", rule: uaeLeaveSalaryRule, product: "payroll" },
  "in-ctc": { name: "CTC → Take-home", blurb: "Monthly in-hand pay under the new regime.", region: "in", rule: indiaTakeHomeRule, product: "payroll" },
  "in-gratuity": { name: "Gratuity Calculator", blurb: "Payment of Gratuity Act, 1972.", region: "in", rule: indiaGratuityRule, product: "payroll" },
  "leave-balance": { name: "Leave Balance", blurb: "Accrued, taken and remaining leave.", region: "both", rule: leaveBalanceRule, product: "core-hr" },
};

export function toolsForRegion(region: Region): ToolId[] {
  return (Object.keys(toolMeta) as ToolId[]).filter((k) => toolMeta[k].region === region || toolMeta[k].region === "both");
}

/* ---------------- primitives ---------------- */

function Field({
  label,
  value,
  onChange,
  suffix,
  step = 1,
  min = 0,
  dark,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  suffix?: string;
  step?: number;
  min?: number;
  dark?: boolean;
}) {
  const id = useId();
  return (
    <label htmlFor={id} className="block">
      <span className={`mono-label ${dark ? "text-white/50" : "text-ink/50"}`}>{label}</span>
      <span
        className={`mt-1.5 flex items-center rounded-xl border px-3.5 py-2.5 transition-colors focus-within:border-brand ${
          dark ? "border-white/12 bg-white/[0.04]" : "border-ink/10 bg-white"
        }`}
      >
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          step={step}
          value={Number.isFinite(value) ? value : ""}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="w-full bg-transparent text-lg tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
        {suffix && <span className={`ml-2 text-sm ${dark ? "text-white/40" : "text-ink/40"}`}>{suffix}</span>}
      </span>
    </label>
  );
}

function Toggle({ label, checked, onChange, dark }: { label: string; checked: boolean; onChange: (v: boolean) => void; dark?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex items-center gap-3 text-sm ${dark ? "text-white/70" : "text-ink/70"}`}
    >
      <span className={`relative h-5 w-9 rounded-full transition-colors ${checked ? "bg-brand" : dark ? "bg-white/15" : "bg-ink/15"}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-4.5" : "translate-x-0.5"}`} />
      </span>
      {label}
    </button>
  );
}

function AnimatedNumber({ value, format }: { value: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const last = useRef(0);
  useEffect(() => {
    const obj = { v: last.current };
    const tween = gsap.to(obj, {
      v: value,
      duration: 0.7,
      ease: "expo.out",
      onUpdate: () => {
        if (ref.current) ref.current.textContent = format(obj.v);
      },
    });
    last.current = value;
    return () => {
      tween.kill();
    };
  }, [value, format]);
  return <span ref={ref}>{format(value)}</span>;
}

function Result({
  label,
  value,
  format,
  rows,
  note,
  dark,
}: {
  label: string;
  value: number;
  format: (n: number) => string;
  rows?: [string, string][];
  note?: string;
  dark?: boolean;
}) {
  return (
    <div aria-live="polite" className={`rounded-2xl p-5 ${dark ? "bg-white/[0.05]" : "bg-ink text-white"}`}>
      <div className="mono-label text-white/50">{label}</div>
      <div className="mt-2 text-[clamp(2rem,4vw,3.25rem)] leading-none font-medium tracking-tight tabular-nums">
        <AnimatedNumber value={value} format={format} />
      </div>
      {note && <p className="mt-2 text-sm text-brand">{note}</p>}
      {rows && (
        <dl className="mt-4 space-y-1.5 border-t border-white/10 pt-3 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 text-white/65">
              <dt>{k}</dt>
              <dd className="tabular-nums text-white">{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

export function RuleNote({ rule, dark }: { rule: RuleMeta; dark?: boolean }) {
  return (
    <details className={`group mt-4 text-sm ${dark ? "text-white/55" : "text-ink/55"}`}>
      <summary className="cursor-pointer list-none select-none">
        <span className="mono-label underline decoration-dotted underline-offset-4">
          Assumptions · v{rule.version} · effective {rule.effectiveFrom}
        </span>
      </summary>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {rule.assumptions.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>
      <p className="mt-2">
        Source: {rule.source}. Estimates only, not legal or tax advice. Confirm with a qualified professional.
      </p>
    </details>
  );
}

/* ---------------- tools ---------------- */

export function ToolWidget({ id, region, dark = false }: { id: ToolId; region: Region; dark?: boolean }) {
  const money = (r: Region) => (n: number) => formatMoney(n, r);
  const grid = "grid gap-4 sm:grid-cols-2";

  const [aeBasic, setAeBasic] = useState(12000);
  const [aeYears, setAeYears] = useState(6.5);
  const [aeHousing, setAeHousing] = useState(4000);
  const [aeDays, setAeDays] = useState(30);
  const [encash, setEncash] = useState(false);

  const [ctc, setCtc] = useState(1_800_000);
  const [basicPct, setBasicPct] = useState(40);
  const [capPf, setCapPf] = useState(true);
  const [inBasic, setInBasic] = useState(60000);
  const [inYears, setInYears] = useState(7.7);

  const [annual, setAnnual] = useState(30);
  const [months, setMonths] = useState(8);
  const [taken, setTaken] = useState(9);
  const [carry, setCarry] = useState(4);

  const lbl = region === "ae" ? "AED" : "₹";

  let body: React.ReactNode = null;

  if (id === "ae-gratuity") {
    const r = uaeGratuity(aeBasic || 0, aeYears || 0);
    body = (
      <div className={grid}>
        <div className="space-y-4">
          <Field dark={dark} label="Monthly basic salary" suffix="AED" value={aeBasic} onChange={setAeBasic} step={500} />
          <Field dark={dark} label="Years of service" suffix="yrs" value={aeYears} onChange={setAeYears} step={0.5} />
        </div>
        <Result
          dark={dark}
          label="Estimated gratuity"
          value={r.amount}
          format={money("ae")}
          note={!r.eligible ? "Gratuity starts after 1 year of continuous service." : r.capped ? "Capped at 2 years' basic wage." : undefined}
          rows={[
            ["Gratuity days earned", `${r.days.toFixed(1)} days`],
            ["Daily basic wage", formatMoney((aeBasic || 0) / 30, "ae", 2)],
          ]}
        />
      </div>
    );
  } else if (id === "ae-leave-salary") {
    const r = uaeLeaveSalary(aeBasic || 0, aeHousing || 0, aeDays || 0, encash);
    body = (
      <div className={grid}>
        <div className="space-y-4">
          <Field dark={dark} label="Monthly basic" suffix="AED" value={aeBasic} onChange={setAeBasic} step={500} />
          <Field dark={dark} label="Housing allowance" suffix="AED" value={aeHousing} onChange={setAeHousing} step={250} />
          <Field dark={dark} label="Leave days" suffix="days" value={aeDays} onChange={setAeDays} />
          <Toggle dark={dark} label="Encashment at exit (basic only)" checked={encash} onChange={setEncash} />
        </div>
        <Result dark={dark} label="Leave salary" value={r.amount} format={money("ae")} rows={[["Daily rate", formatMoney(r.daily, "ae", 2)]]} />
      </div>
    );
  } else if (id === "in-ctc") {
    const r = indiaTakeHome(ctc || 0, basicPct || 0, capPf);
    const f = (n: number) => formatMoney(n, "in");
    body = (
      <div className={grid}>
        <div className="space-y-4">
          <Field dark={dark} label="Annual CTC" suffix="₹" value={ctc} onChange={setCtc} step={50000} />
          <Field dark={dark} label="Basic as % of CTC" suffix="%" value={basicPct} onChange={setBasicPct} />
          <Toggle dark={dark} label="Cap PF at ₹15,000 wage ceiling" checked={capPf} onChange={setCapPf} />
        </div>
        <Result
          dark={dark}
          label="Monthly take-home"
          value={r.monthly}
          format={f}
          rows={[
            ["Gross salary / yr", f(r.gross)],
            ["Employee PF / yr", `− ${f(r.employeePf)}`],
            ["Professional tax / yr", `− ${f(r.pt)}`],
            ["Income tax (new regime) / yr", `− ${f(r.tax)}`],
          ]}
        />
      </div>
    );
  } else if (id === "in-gratuity") {
    const r = indiaGratuity(inBasic || 0, inYears || 0);
    body = (
      <div className={grid}>
        <div className="space-y-4">
          <Field dark={dark} label="Last drawn basic + DA / month" suffix="₹" value={inBasic} onChange={setInBasic} step={1000} />
          <Field dark={dark} label="Years of service" suffix="yrs" value={inYears} onChange={setInYears} step={0.1} />
        </div>
        <Result
          dark={dark}
          label="Estimated gratuity"
          value={r.amount}
          format={money("in")}
          note={!r.eligible ? "Gratuity is payable after 5 years of continuous service." : r.capped ? "Capped at ₹20,00,000." : undefined}
          rows={[["Years counted", `${r.years}`]]}
        />
      </div>
    );
  } else {
    const r = leaveBalance(annual || 0, months || 0, taken || 0, carry || 0);
    body = (
      <div className={grid}>
        <div className="grid grid-cols-2 gap-4">
          <Field dark={dark} label="Annual leave" suffix="days" value={annual} onChange={setAnnual} />
          <Field dark={dark} label="Months worked" suffix="mo" value={months} onChange={setMonths} />
          <Field dark={dark} label="Leave taken" suffix="days" value={taken} onChange={setTaken} />
          <Field dark={dark} label="Carried forward" suffix="days" value={carry} onChange={setCarry} />
        </div>
        <Result
          dark={dark}
          label="Leave available"
          value={r.balance}
          format={(n) => `${n.toFixed(1)} days`}
          rows={[["Accrued this year", `${r.accrued.toFixed(1)} days`]]}
        />
      </div>
    );
  }

  return (
    <div data-currency={lbl}>
      {body}
      <RuleNote rule={toolMeta[id].rule} dark={dark} />
    </div>
  );
}
