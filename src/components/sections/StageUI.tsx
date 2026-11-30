"use client";

import { formatMoney, regionConfig, type Region } from "@/lib/regions";

const card = "rounded-[26px] border border-ink/6 bg-white p-6 text-ink shadow-[0_40px_80px_-40px_rgba(14,12,31,.35)]";

function Bar({ v, tone = "bg-brand" }: { v: number; tone?: string }) {
  return (
    <span className="block h-1.5 w-full overflow-hidden rounded-full bg-ink/8">
      <span data-bar className={`block h-full rounded-full ${tone}`} style={{ width: `${v}%` }} />
    </span>
  );
}

function Recruit({ region }: { region: Region }) {
  const ppl = regionConfig[region].people;
  const cols = [
    { k: "Applied", n: 128 },
    { k: "Screened", n: 34 },
    { k: "Interview", n: 9 },
    { k: "Offer", n: 2 },
  ];
  return (
    <div className={card}>
      <div className="flex items-center justify-between">
        <div>
          <div className="mono-label text-ink/40">Role · Field Sales Executive</div>
          <div className="mt-1 text-xl font-medium tracking-tight">Hiring pipeline</div>
        </div>
        <span className="rounded-full bg-brand/15 px-3 py-1 text-xs text-brand-deep">AI ranked</span>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {cols.map((c, ci) => (
          <div key={c.k} className="rounded-2xl bg-paper p-2.5">
            <div className="flex justify-between text-xs text-ink/50">
              <span>{c.k}</span>
              <span className="tabular-nums">{c.n}</span>
            </div>
            <div className="mt-2 space-y-1.5">
              {ppl.slice(0, 4 - ci).map((p, i) => (
                <div key={p} data-item className="rounded-xl bg-white p-2 text-[11px]">
                  <div className="font-medium">{p}</div>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <Bar v={94 - i * 9 - ci * 3} />
                    <span className="tabular-nums text-ink/50">{94 - i * 9 - ci * 3}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Onboard({ region }: { region: Region }) {
  const who = regionConfig[region].people[3];
  const items = [
    ["Offer letter signed", true],
    [region === "ae" ? "Emirates ID & visa uploaded" : "Aadhaar & PAN verified", true],
    ["Bank details added", true],
    ["Laptop & access requested", true],
    ["Policies acknowledged", false],
    ["Buddy assigned", false],
  ] as const;
  const done = items.filter((i) => i[1]).length;
  return (
    <div className={card}>
      <div className="flex items-center gap-4">
        <svg viewBox="0 0 40 40" className="h-16 w-16 -rotate-90">
          <circle cx="20" cy="20" r="16" fill="none" stroke="#ECECF3" strokeWidth="4" />
          <circle cx="20" cy="20" r="16" fill="none" stroke="#694BFD" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${(done / items.length) * 100.5} 100.5`} />
        </svg>
        <div>
          <div className="mono-label text-ink/40">Starts Monday</div>
          <div className="text-xl font-medium tracking-tight">{who}</div>
          <div className="text-sm text-ink/50">
            {done} of {items.length} tasks done before day one
          </div>
        </div>
      </div>
      <ul className="mt-5 divide-y divide-ink/6">
        {items.map(([t, ok]) => (
          <li key={t} data-item className="flex items-center justify-between py-2.5 text-sm">
            <span className={ok ? "" : "text-ink/50"}>{t}</span>
            <span className={`grid h-5 w-5 place-items-center rounded-full text-[10px] ${ok ? "bg-brand text-white" : "border border-ink/15"}`}>{ok ? "✓" : ""}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Manage({ region }: { region: Region }) {
  const r = regionConfig[region];
  const docs =
    region === "ae"
      ? [
          ["Residence visa", "Expires in 21 days", "ember"],
          ["Emirates ID", "Valid · 2027", "brand"],
          ["Labour contract", "Signed", "brand"],
        ]
      : [
          ["Employment contract", "Signed", "brand"],
          ["PAN card", "Verified", "brand"],
          ["Background check", "Due in 5 days", "ember"],
        ];
  return (
    <div className={card}>
      <div className="flex items-center gap-4">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-ink text-lg font-medium text-white">{r.people[0].slice(0, 2)}</div>
        <div>
          <div className="text-xl font-medium tracking-tight">{r.people[0]}</div>
          <div className="text-sm text-ink/50">Operations Lead · {r.city}</div>
        </div>
      </div>
      <dl className="mt-5 grid grid-cols-3 gap-2 text-sm">
        {[
          ["Shift", "General 9–6"],
          ["Manager", r.people[2]],
          ["Assets", "Laptop, SIM"],
        ].map(([k, v]) => (
          <div key={k} data-item className="rounded-xl bg-paper p-3">
            <dt className="mono-label !text-[10px] text-ink/40">{k}</dt>
            <dd className="mt-1">{v}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-4 space-y-2">
        {docs.map(([d, s, tone]) => (
          <li key={d} data-item className="flex items-center justify-between rounded-xl border border-ink/8 px-3 py-2.5 text-sm">
            {d}
            <span className={`rounded-full px-2.5 py-0.5 text-xs ${tone === "ember" ? "bg-ember/12 text-ember" : "bg-brand/12 text-brand-deep"}`}>{s}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Track() {
  const days = ["M", "T", "W", "T", "F", "S"];
  const grid = [
    [1, 1, 1, 2, 1, 0],
    [1, 1, 3, 1, 1, 0],
    [1, 2, 1, 1, 1, 1],
    [1, 1, 1, 1, 3, 0],
  ];
  const tone = ["bg-ink/6", "bg-brand", "bg-ember", "bg-brand/40"];
  return (
    <div className={card}>
      <div className="flex items-center justify-between">
        <div className="text-xl font-medium tracking-tight">Attendance · this month</div>
        <span className="text-sm text-ink/50">96.4% on time</span>
      </div>
      <div className="mt-5 grid grid-cols-6 gap-1.5">
        {days.map((d, i) => (
          <div key={i} className="mono-label text-center !text-[10px] text-ink/40">
            {d}
          </div>
        ))}
        {grid.flat().map((v, i) => (
          <div key={i} data-item className={`aspect-square rounded-lg ${tone[v]}`} />
        ))}
      </div>
      <div className="mt-4 flex gap-4 text-xs text-ink/55">
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-brand" />Present</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-ember" />Late</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-brand/40" />Leave</span>
      </div>
      <ul className="mt-4 space-y-2 text-sm">
        {[
          ["08:52", "Face ID · Main office", "In"],
          ["13:04", "Geo-fence · Client site", "Moved"],
          ["18:11", "Mobile · Client site", "Out"],
        ].map(([t, w, s]) => (
          <li key={t} data-item className="flex items-center justify-between rounded-xl bg-paper px-3 py-2">
            <span className="tabular-nums">{t}</span>
            <span className="text-ink/55">{w}</span>
            <span className="mono-label !text-[10px]">{s}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Pay({ region }: { region: Region }) {
  const f = (n: number) => formatMoney(n, region);
  const k = region === "ae" ? 1 : 22;
  return (
    <div className={card}>
      <div className="flex items-center justify-between">
        <div>
          <div className="mono-label text-ink/40">Payroll · November</div>
          <div className="mt-1 text-xl font-medium tracking-tight">214 employees</div>
        </div>
        <span className="rounded-full bg-ink px-3 py-1 text-xs text-white">Ready to approve</span>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2">
        {[
          ["Gross", 1_284_500 * k],
          ["Deductions", 96_420 * k],
          ["Net pay", 1_188_080 * k],
        ].map(([l, v]) => (
          <div key={l} data-item className="rounded-2xl bg-paper p-3">
            <div className="mono-label !text-[10px] text-ink/40">{l}</div>
            <div className="mt-1 text-lg font-medium tracking-tight tabular-nums">{f(v as number)}</div>
          </div>
        ))}
      </div>
      <div className="mt-4 text-sm font-medium">3 exceptions to review</div>
      <ul className="mt-2 space-y-2 text-sm">
        {[
          ["Overtime above policy", "2 employees"],
          ["New joiner, pro-rated", "1 employee"],
          [region === "ae" ? "Gratuity settlement" : "Full & final settlement", "1 employee"],
        ].map(([a, b]) => (
          <li key={a} data-item className="flex items-center justify-between rounded-xl border border-ink/8 px-3 py-2.5">
            <span>{a}</span>
            <span className="text-ink/50">{b}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex gap-2">
        <span className="flex-1 rounded-full bg-brand py-2.5 text-center text-sm font-medium text-white">Approve run</span>
        <span className="rounded-full border border-ink/10 px-4 py-2.5 text-sm">{region === "ae" ? "WPS file" : "Bank file"}</span>
      </div>
    </div>
  );
}

function Grow({ region }: { region: Region }) {
  const ppl = regionConfig[region].people;
  return (
    <div className={card}>
      <div className="flex items-center justify-between">
        <div className="text-xl font-medium tracking-tight">Team growth · Q4</div>
        <span className="text-sm text-brand-deep">Reviews 82% complete</span>
      </div>
      <svg viewBox="0 0 300 110" className="mt-4 w-full">
        <defs>
          <linearGradient id="gg" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#694BFD" stopOpacity=".35" />
            <stop offset="1" stopColor="#694BFD" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 90 C40 85 60 70 90 72 S150 50 180 46 240 30 300 14 L300 110 L0 110Z" fill="url(#gg)" />
        <path data-path d="M0 90 C40 85 60 70 90 72 S150 50 180 46 240 30 300 14" fill="none" stroke="#694BFD" strokeWidth="2.5" />
      </svg>
      <ul className="mt-3 space-y-3 text-sm">
        {ppl.slice(0, 3).map((p, i) => (
          <li key={p} data-item>
            <div className="flex justify-between">
              <span>{p}</span>
              <span className="text-ink/50">{["Lead certification", "Q4 sales goal", "Mentor 2 joiners"][i]}</span>
            </div>
            <div className="mt-1.5">
              <Bar v={[86, 64, 100][i]} tone={i === 2 ? "bg-ink" : "bg-brand"} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function StageUI({ stage, region }: { stage: string; region: Region }) {
  switch (stage) {
    case "recruit":
      return <Recruit region={region} />;
    case "onboard":
      return <Onboard region={region} />;
    case "manage":
      return <Manage region={region} />;
    case "track":
      return <Track />;
    case "pay":
      return <Pay region={region} />;
    default:
      return <Grow region={region} />;
  }
}
