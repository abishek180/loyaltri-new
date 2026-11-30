"use client";

import { Icon, type IconName } from "@/components/ui/icons";
import { Avatar } from "@/components/ui/primitives";
import { formatMoney, regionConfig, type Region } from "@/lib/regions";

const nav: [IconName, string, string?][] = [
  ["grid", "Dashboard"],
  ["users", "Employees", "214"],
  ["clock", "Attendance"],
  ["calendar", "Leave", "4"],
  ["wallet", "Payroll"],
  ["briefcase", "Recruitment"],
  ["route", "Field"],
  ["chart", "Reports"],
];

const week = [62, 70, 66, 78, 74, 88, 92, 84, 90, 96, 93, 98];

function Area() {
  const w = 520;
  const h = 150;
  const max = 100;
  const pts = week.map((v, i) => [(i / (week.length - 1)) * w, h - (v / max) * h * 0.9] as const);
  const line = pts.reduce((d, [x, y], i) => {
    if (i === 0) return `M${x} ${y}`;
    const [px, py] = pts[i - 1];
    const cx = (px + x) / 2;
    return `${d} C${cx} ${py}, ${cx} ${y}, ${x} ${y}`;
  }, "");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-[150px] w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="dm-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#694BFD" stopOpacity=".28" />
          <stop offset="1" stopColor="#694BFD" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1="0" x2={w} y1={h * f} y2={h * f} stroke="#0E0C1F" strokeOpacity=".06" />
      ))}
      <path d={`${line} L${w} ${h} L0 ${h}Z`} fill="url(#dm-area)" />
      <path d={line} fill="none" stroke="#694BFD" strokeWidth="2.5" />
      <circle cx={pts[9][0]} cy={pts[9][1]} r="5" fill="#fff" stroke="#694BFD" strokeWidth="2.5" />
    </svg>
  );
}

export function DashboardMock({ region }: { region: Region }) {
  const r = regionConfig[region];
  const [a, b, c, d] = r.people;
  const gross = region === "ae" ? 1_284_500 : 28_259_000;

  return (
    <div className="flex h-[800px] w-[1280px] overflow-hidden bg-[#F8F8FC] text-[13px] text-ink">
      {/* Sidebar */}
      <aside className="flex w-[220px] shrink-0 flex-col border-r border-ink/6 bg-white px-4 py-5">
        <div className="flex items-center gap-2 px-2">
          <svg viewBox="0 0 32 32" className="h-6 w-6">
            <path d="M16 6.5 25.5 23H6.5Z" fill="none" stroke="#0E0C1F" strokeOpacity=".3" strokeWidth="1.6" />
            <circle cx="16" cy="6.5" r="4.2" fill="#694BFD" />
            <circle cx="6.5" cy="23" r="4.2" fill="#0E0C1F" />
            <circle cx="25.5" cy="23" r="4.2" fill="#0E0C1F" />
          </svg>
          <span className="text-[17px] font-semibold tracking-[-0.04em]">loyaltri</span>
        </div>
        <div className="mt-6 rounded-xl border border-ink/8 px-3 py-2 text-[12px]">
          <div className="text-ink/45">Company</div>
          <div className="mt-0.5 flex items-center justify-between font-medium">
            {region === "ae" ? "Al Noor Trading LLC" : "Brightline Retail Pvt Ltd"}
            <span className="text-ink/30">⌄</span>
          </div>
        </div>
        <nav className="mt-5 space-y-0.5">
          {nav.map(([ic, label, badge], i) => (
            <div key={label} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${i === 0 ? "bg-brand-50 font-medium text-brand-deep" : "text-ink/60"}`}>
              <Icon name={ic} className="h-[18px] w-[18px]" />
              <span className="flex-1">{label}</span>
              {badge && <span className={`rounded-full px-1.5 text-[11px] ${i === 3 ? "bg-brand text-white" : "bg-ink/6 text-ink/50"}`}>{badge}</span>}
            </div>
          ))}
        </nav>
        <div className="mt-auto overflow-hidden rounded-2xl bg-ink p-4 text-white">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-brand">
              <Icon name="sparkle" className="h-3.5 w-3.5" />
            </span>
            <span className="font-medium">Loyaltri AI</span>
          </div>
          <p className="mt-2 text-[12px] leading-snug text-white/60">&ldquo;Who hasn&apos;t submitted timesheets this week?&rdquo;</p>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[64px] items-center gap-4 border-b border-ink/6 bg-white px-7">
          <div className="flex h-10 flex-1 items-center gap-2.5 rounded-xl bg-paper px-3.5 text-ink/40">
            <Icon name="search" />
            Search people, payslips, policies… or ask AI
            <span className="ml-auto rounded-md bg-white px-1.5 py-0.5 font-mono text-[10px] text-ink/40">⌘K</span>
          </div>
          <span className="rounded-full border border-ink/8 px-3 py-1.5 text-[12px]">{r.city}</span>
          <span className="relative grid h-10 w-10 place-items-center rounded-xl border border-ink/8">
            <Icon name="bell" />
            <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-brand ring-2 ring-white" />
          </span>
          <Avatar name={a} className="h-10 w-10 text-[12px]" />
        </header>

        <div className="flex-1 space-y-5 overflow-hidden p-7">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-ink/45">Thursday, 27 November</div>
              <div className="mt-1 text-[26px] font-semibold tracking-[-0.03em]">Good morning, {a.split(" ")[0]}</div>
            </div>
            <div className="flex gap-2">
              <span className="rounded-xl border border-ink/8 bg-white px-4 py-2.5 font-medium">Add employee</span>
              <span className="rounded-xl bg-brand px-4 py-2.5 font-medium text-white">Run payroll</span>
            </div>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-4 gap-4">
            {[
              ["Headcount", "214", "+6 this month", "users"],
              ["Present today", "196", "91.6% on time", "face"],
              ["On leave", "9", "3 pending approval", "calendar"],
              ["Field visits", "38/52", "11 on site now", "pin"],
            ].map(([k, v, s, ic], i) => (
              <div key={k} className={`rounded-2xl p-4 ${i === 0 ? "bg-brand text-white" : "border border-ink/6 bg-white"}`}>
                <div className={`flex items-center justify-between ${i === 0 ? "text-white/75" : "text-ink/50"}`}>
                  {k}
                  <span className={`grid h-8 w-8 place-items-center rounded-lg ${i === 0 ? "bg-white/20" : "bg-brand-50 text-brand-deep"}`}>
                    <Icon name={ic as IconName} />
                  </span>
                </div>
                <div className="mt-3 text-[30px] leading-none font-semibold tracking-[-0.04em]">{v}</div>
                <div className={`mt-2 text-[12px] ${i === 0 ? "text-white/80" : "text-brand-deep"}`}>{s}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-[1.45fr_1fr] gap-4">
            <div className="rounded-2xl border border-ink/6 bg-white p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">Attendance trend</div>
                  <div className="text-[12px] text-ink/45">On-time arrivals, last 12 weeks</div>
                </div>
                <div className="flex rounded-lg bg-paper p-0.5 text-[12px]">
                  {["Week", "Month", "Quarter"].map((t, i) => (
                    <span key={t} className={`rounded-md px-3 py-1 ${i === 2 ? "bg-white font-medium shadow-sm" : "text-ink/45"}`}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-[28px] font-semibold tracking-[-0.04em]">96.4%</span>
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] text-brand-deep">▲ 4.1%</span>
              </div>
              <Area />
            </div>

            <div className="rounded-2xl border border-ink/6 bg-white p-5">
              <div className="flex items-center justify-between">
                <div className="font-semibold">Needs your approval</div>
                <span className="text-[12px] text-brand-deep">View all</span>
              </div>
              <ul className="mt-3 space-y-2.5">
                {[
                  [b, "Annual leave · 3 days", "Dec 9 – 11", 1],
                  [c, "Expense claim · fuel", formatMoney(region === "ae" ? 186 : 1840, region), 2],
                  [d, "Overtime · 4.5 hrs", "Site B", 3],
                ].map(([n, t, s, h]) => (
                  <li key={n as string} className="flex items-center gap-3 rounded-xl bg-paper p-2.5">
                    <Avatar name={n as string} hue={h as number} className="h-9 w-9 text-[11px]" />
                    <div className="min-w-0 flex-1">
                      <div className="font-medium">{n}</div>
                      <div className="text-[12px] text-ink/50">
                        {t} · {s}
                      </div>
                    </div>
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-white">
                      <Icon name="check" />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-[1fr_1fr_0.9fr] gap-4">
            <div className="rounded-2xl bg-ink p-5 text-white">
              <div className="flex items-center justify-between">
                <span className="font-semibold">November payroll</span>
                <span className="rounded-full bg-brand px-2.5 py-0.5 text-[11px]">Ready</span>
              </div>
              <div className="mt-3 text-[26px] font-semibold tracking-[-0.04em]">{formatMoney(gross, region)}</div>
              <div className="mt-3 flex gap-1">
                {["Attendance", "Variables", "Review", "Approve", region === "ae" ? "WPS" : "Bank"].map((s, i) => (
                  <div key={s} className="flex-1">
                    <div className={`h-1.5 rounded-full ${i < 3 ? "bg-brand" : "bg-white/15"}`} />
                    <div className="mt-1.5 text-[10px] text-white/50">{s}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative overflow-hidden rounded-2xl border border-ink/6 bg-[#EFEDF8] p-5">
              <svg viewBox="0 0 300 120" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
                {[20, 55, 90].map((y) => (
                  <line key={y} x1="0" x2="300" y1={y} y2={y + 8} stroke="#fff" strokeWidth="7" />
                ))}
                {[60, 150, 240].map((x) => (
                  <line key={x} y1="0" y2="120" x1={x} x2={x - 12} stroke="#fff" strokeWidth="7" />
                ))}
                <path d="M20 100 C 80 90, 90 40, 150 50 S 230 90, 285 30" fill="none" stroke="#694BFD" strokeWidth="3" strokeDasharray="1 7" strokeLinecap="round" />
                <circle cx="150" cy="50" r="6" fill="#694BFD" stroke="#fff" strokeWidth="3" />
                <circle cx="285" cy="30" r="6" fill="#0E0C1F" stroke="#fff" strokeWidth="3" />
              </svg>
              <div className="relative inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[12px] font-medium shadow-sm">
                <span className="h-2 w-2 rounded-full bg-brand" /> Field · 11 live
              </div>
            </div>
            <div className="rounded-2xl border border-ink/6 bg-white p-5">
              <div className="font-semibold">Coming up</div>
              <ul className="mt-3 space-y-2 text-[12px]">
                <li className="flex justify-between">
                  <span>{region === "ae" ? "3 visas expiring" : "2 probation reviews"}</span>
                  <span className="text-brand-deep">7 days</span>
                </li>
                <li className="flex justify-between">
                  <span>4 new joiners</span>
                  <span className="text-ink/45">Monday</span>
                </li>
                <li className="flex justify-between">
                  <span>Q4 performance cycle</span>
                  <span className="text-ink/45">Dec 15</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
