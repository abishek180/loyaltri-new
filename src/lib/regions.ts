export const REGIONS = ["in", "ae"] as const;
export type Region = (typeof REGIONS)[number];

export const REGION_COOKIE = "lt_region";
export const GEO_COOKIE = "lt_geo";

export function isRegion(v: string | undefined | null): v is Region {
  return !!v && (REGIONS as readonly string[]).includes(v);
}

/** Map an ISO country code to the closest Loyaltri region. */
export function regionForCountry(country?: string | null): Region {
  const c = (country ?? "").toUpperCase();
  const gulf = ["AE", "SA", "QA", "OM", "BH", "KW"];
  return gulf.includes(c) ? "ae" : "in";
}

export interface RegionConfig {
  code: Region;
  country: string;
  short: string;
  locale: string;
  currency: string;
  currencySymbol: string;
  phonePrefix: string;
  city: string;
  timeZone: string;
  hq: string;
  compliance: { title: string; body: string }[];
  fieldPlaces: string[];
  people: string[];
  seo: { title: string; description: string };
}

export const regionConfig: Record<Region, RegionConfig> = {
  in: {
    code: "in",
    country: "India",
    short: "IN",
    locale: "en-IN",
    currency: "INR",
    currencySymbol: "₹",
    phonePrefix: "+91",
    city: "Bengaluru",
    timeZone: "Asia/Kolkata",
    hq: "Hustlehub 1907, 240, 19th Main Rd, 4th Sector, HSR Layout, Bengaluru, Karnataka 560102",
    compliance: [
      { title: "PF & ESI", body: "Statutory contributions calculated inside every payroll run." },
      { title: "Professional Tax", body: "State-wise slabs applied automatically to each employee." },
      { title: "TDS on salary", body: "Old and new regime projections employees can actually read." },
      { title: "Gratuity", body: "Accruals tracked from date of joining, ready at full & final." },
    ],
    fieldPlaces: ["Indiranagar", "Koramangala", "Whitefield", "HSR Layout", "MG Road", "Jayanagar"],
    people: ["Ananya R.", "Rahul M.", "Divya K.", "Arjun S."],
    seo: {
      title: "Loyaltri HRMS India — HR, Payroll & Field Workforce Software",
      description:
        "HR, payroll, AI recruitment and field workforce management for Indian businesses. PF, ESI, PT and TDS-aware payroll, free HR calculators and an AI HR companion.",
    },
  },
  ae: {
    code: "ae",
    country: "United Arab Emirates",
    short: "AE",
    locale: "en-AE",
    currency: "AED",
    currencySymbol: "AED",
    phonePrefix: "+971",
    city: "Dubai",
    timeZone: "Asia/Dubai",
    hq: "302 Red Crescent Building, Al Garhoud, Dubai, UAE, PO Box 3100",
    compliance: [
      { title: "WPS-ready payroll", body: "Salary files prepared for the Wage Protection System." },
      { title: "UAE Labour Law leave", body: "Annual, sick and special leave rules configured per policy." },
      { title: "End-of-service gratuity", body: "Accrued daily, visible to HR, settled at final settlement." },
      { title: "Document expiry", body: "Visa, Emirates ID and passport renewals flagged before they lapse." },
    ],
    fieldPlaces: ["Jebel Ali", "Al Quoz", "Deira", "Business Bay", "Dubai Marina", "Al Barsha"],
    people: ["Aisha K.", "Omar H.", "Priya N.", "Yousef A."],
    seo: {
      title: "Loyaltri HRMS UAE — HR, WPS Payroll & Field Workforce Software",
      description:
        "HR, WPS payroll, AI recruitment and field workforce management for UAE businesses. Gratuity and leave salary calculators and an AI HR companion.",
    },
  },
};

export function formatMoney(value: number, region: Region, digits = 0) {
  const r = regionConfig[region];
  return new Intl.NumberFormat(r.locale, {
    style: "currency",
    currency: r.currency,
    maximumFractionDigits: digits,
  }).format(Number.isFinite(value) ? value : 0);
}
