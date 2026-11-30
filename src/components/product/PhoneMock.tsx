import { Icon, type IconName } from "@/components/ui/icons";
import { Avatar } from "@/components/ui/primitives";
import { regionConfig, type Region } from "@/lib/regions";

export function PhoneFrame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative rounded-[46px] bg-ink p-[9px] shadow-[0_50px_100px_-30px_rgba(14,12,31,.55),inset_0_0_0_1.5px_rgba(255,255,255,.08)] ${className}`}>
      <div className="relative h-full w-full overflow-hidden rounded-[38px] bg-white">
        <div className="absolute top-2 left-1/2 z-10 h-[22px] w-[84px] -translate-x-1/2 rounded-full bg-ink" />
        {children}
      </div>
    </div>
  );
}

/** Employee app home screen (static). Designed at 300 × 620. */
export function PhoneHome({ region }: { region: Region }) {
  const r = regionConfig[region];
  const actions: [IconName, string][] = [
    ["calendar", "Leave"],
    ["wallet", "Payslip"],
    ["receipt", "Expense"],
    ["users", "Team"],
  ];
  return (
    <div className="flex h-full flex-col bg-[#F8F8FC] px-4 pt-11 pb-4 text-[12px] text-ink">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-ink/45">Good morning</div>
          <div className="text-[18px] font-semibold tracking-[-0.03em]">{r.people[0]}</div>
        </div>
        <Avatar name={r.people[0]} className="h-9 w-9 text-[11px]" />
      </div>

      <div className="mt-4 overflow-hidden rounded-[22px] bg-brand p-4 text-white">
        <div className="flex items-center justify-between text-white/80">
          <span>Checked in</span>
          <span className="flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px]">
            <Icon name="pin" className="h-3 w-3" /> Geo-verified
          </span>
        </div>
        <div className="mt-1 text-[28px] font-semibold tracking-[-0.04em]">08:56</div>
        <div className="text-white/80">{r.fieldPlaces[0]} site · Shift A</div>
        <div className="mt-3 h-1.5 rounded-full bg-white/25">
          <div className="h-full w-[38%] rounded-full bg-white" />
        </div>
        <div className="mt-1.5 flex justify-between text-[10px] text-white/70">
          <span>3h 12m worked</span>
          <span>Ends 18:00</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2">
        {actions.map(([ic, l]) => (
          <div key={l} className="flex flex-col items-center gap-1.5">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-brand-deep shadow-sm">
              <Icon name={ic} className="h-5 w-5" />
            </span>
            <span className="text-[10px] text-ink/60">{l}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-[18px] bg-white p-3.5 shadow-sm">
        <div className="flex justify-between">
          <span className="font-medium">Leave balance</span>
          <span className="text-brand-deep">Apply</span>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center">
          {[
            ["18.5", "Annual"],
            ["10", "Sick"],
            ["2", "Comp-off"],
          ].map(([v, l]) => (
            <div key={l} className="rounded-xl bg-paper py-2">
              <div className="text-[16px] font-semibold">{v}</div>
              <div className="text-[10px] text-ink/45">{l}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3 rounded-[18px] bg-white p-3 shadow-sm">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-white">
          <Icon name="wallet" />
        </span>
        <div className="flex-1">
          <div className="font-medium">November payslip</div>
          <div className="text-[10px] text-ink/45">Published today</div>
        </div>
        <Icon name="arrow" className="h-4 w-4 text-brand-deep" />
      </div>
    </div>
  );
}
