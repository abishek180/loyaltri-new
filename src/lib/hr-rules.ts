/**
 * Versioned, documented HR calculation rules.
 * Every rule carries its source, effective date and assumptions so the UI can
 * display them. All rules must be reviewed by a qualified professional before launch.
 */

export interface RuleMeta {
  id: string;
  version: string;
  effectiveFrom: string;
  source: string;
  assumptions: string[];
}

/* ------------------------------ UAE ------------------------------ */

export const uaeGratuityRule: RuleMeta = {
  id: "ae-gratuity",
  version: "2022.1",
  effectiveFrom: "2022-02-02",
  source: "UAE Federal Decree-Law No. 33 of 2021, Article 51",
  assumptions: [
    "Private-sector employee on a full-time contract with at least 1 year of continuous service.",
    "21 days' basic wage per year for the first 5 years, 30 days per year after that.",
    "Daily wage = monthly basic ÷ 30. Partial years are pro-rated.",
    "Total gratuity is capped at 2 years' basic wage. Unpaid leave days are excluded from service.",
  ],
};

export function uaeGratuity(basicMonthly: number, years: number) {
  if (years < 1 || basicMonthly <= 0) return { amount: 0, days: 0, capped: false, eligible: false };
  const daily = basicMonthly / 30;
  const first = Math.min(years, 5) * 21;
  const rest = Math.max(years - 5, 0) * 30;
  const days = first + rest;
  const raw = days * daily;
  const cap = basicMonthly * 24;
  return { amount: Math.min(raw, cap), days, capped: raw > cap, eligible: true };
}

export const uaeLeaveSalaryRule: RuleMeta = {
  id: "ae-leave-salary",
  version: "2022.1",
  effectiveFrom: "2022-02-02",
  source: "UAE Federal Decree-Law No. 33 of 2021, Article 29",
  assumptions: [
    "Leave salary while on annual leave = basic wage + housing allowance.",
    "Daily rate = (basic + housing) ÷ 30.",
    "For encashment of unused leave at exit, only the basic wage applies.",
  ],
};

export function uaeLeaveSalary(basic: number, housing: number, days: number, encashment = false) {
  const daily = (encashment ? basic : basic + housing) / 30;
  return { amount: Math.max(daily * days, 0), daily };
}

/* ------------------------------ INDIA ------------------------------ */

export const indiaGratuityRule: RuleMeta = {
  id: "in-gratuity",
  version: "2024.1",
  effectiveFrom: "2024-01-01",
  source: "Payment of Gratuity Act, 1972 — Section 4",
  assumptions: [
    "Organisation is covered by the Act. Employee has 5+ years of continuous service.",
    "Gratuity = 15 × last drawn (basic + DA) × years ÷ 26.",
    "A final part-year of more than 6 months rounds up to a full year.",
    "Tax-free limit and statutory ceiling taken as ₹20,00,000.",
  ],
};

export function indiaGratuity(basicDa: number, yearsExact: number) {
  const whole = Math.floor(yearsExact);
  const years = yearsExact - whole > 0.5 ? whole + 1 : whole;
  if (yearsExact < 5 || basicDa <= 0) return { amount: 0, years, eligible: false, capped: false };
  const raw = (15 * basicDa * years) / 26;
  const cap = 2_000_000;
  return { amount: Math.min(raw, cap), years, eligible: true, capped: raw > cap };
}

export const indiaTakeHomeRule: RuleMeta = {
  id: "in-ctc-takehome",
  version: "FY2025-26.1",
  effectiveFrom: "2025-04-01",
  source: "Income-tax Act (new regime, Sec. 115BAC) as amended by Finance Act 2025; EPF Scheme 1952",
  assumptions: [
    "New tax regime, resident individual below 60. Standard deduction ₹75,000.",
    "Rebate u/s 87A makes tax nil up to ₹12,00,000 taxable income (marginal relief not modelled).",
    "Slabs: 0–4L nil, 4–8L 5%, 8–12L 10%, 12–16L 15%, 16–20L 20%, 20–24L 25%, above 24L 30%. Plus 4% cess. Surcharge not modelled.",
    "Employee PF 12% of basic, optionally capped at a ₹15,000 wage ceiling. Employer PF is part of CTC.",
    "Professional tax ₹2,400 a year (Karnataka). Gratuity is not included in CTC.",
  ],
};

const slabs: [number, number][] = [
  [400_000, 0],
  [800_000, 0.05],
  [1_200_000, 0.1],
  [1_600_000, 0.15],
  [2_000_000, 0.2],
  [2_400_000, 0.25],
  [Infinity, 0.3],
];

export function indiaNewRegimeTax(taxable: number) {
  if (taxable <= 1_200_000) return 0;
  let tax = 0;
  let prev = 0;
  for (const [limit, rate] of slabs) {
    if (taxable > prev) tax += (Math.min(taxable, limit) - prev) * rate;
    prev = limit;
  }
  return tax * 1.04;
}

export function indiaTakeHome(ctc: number, basicPct: number, capPf: boolean) {
  const basic = (ctc * basicPct) / 100;
  const pfWage = capPf ? Math.min(basic, 15_000 * 12) : basic;
  const employerPf = pfWage * 0.12;
  const employeePf = pfWage * 0.12;
  const gross = Math.max(ctc - employerPf, 0);
  const pt = gross > 0 ? 2_400 : 0;
  const taxable = Math.max(gross - 75_000, 0);
  const tax = indiaNewRegimeTax(taxable);
  const net = Math.max(gross - employeePf - pt - tax, 0);
  return { basic, gross, employerPf, employeePf, pt, tax, net, monthly: net / 12 };
}

/* ------------------------------ BOTH ------------------------------ */

export const leaveBalanceRule: RuleMeta = {
  id: "leave-balance",
  version: "1.0",
  effectiveFrom: "2025-01-01",
  source: "Your company leave policy",
  assumptions: [
    "Leave accrues evenly each month from the start of the leave year.",
    "Carry-forward is added on day one of the leave year.",
  ],
};

export function leaveBalance(annual: number, monthsElapsed: number, taken: number, carry: number) {
  const accrued = (annual / 12) * Math.min(Math.max(monthsElapsed, 0), 12);
  return { accrued, balance: accrued + carry - taken };
}
