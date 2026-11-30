import { regionConfig, type Region } from "@/lib/regions";

/*
 * Draws the Loyaltri employee badge (front + back) and the lanyard strap on
 * canvases using the site's own font, and returns the canvases for <Lanyard />.
 * Face size matches the component's portrait card (1.6 x 2.25) at 1024 px wide.
 */

const W = 1024;
const H = 1440;
const BRAND = "#694BFD";
const BRAND_DEEP = "#4527C2";
const INK = "#0E0C1F";
const MUTED = "#9A98AD";

const people: Record<Region, { name: string; role: string; dept: string; company: string; site: string; id: string; initials: string }> = {
  ae: { name: "Aisha Karim", role: "Operations Lead", dept: "Operations", company: "Al Noor Trading LLC", site: "Jebel Ali site", id: "LT-0214", initials: "AK" },
  in: { name: "Ananya Rao", role: "Operations Lead", dept: "Operations", company: "Brightline Retail Pvt Ltd", site: "Indiranagar store", id: "LT-0214", initials: "AR" },
};

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function logoMark(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, ink: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 32, s / 32);
  ctx.strokeStyle = ink;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(16, 6.5);
  ctx.lineTo(25.5, 23);
  ctx.lineTo(6.5, 23);
  ctx.closePath();
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#B9A9FF";
  ctx.beginPath();
  ctx.arc(16, 6.5, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ink;
  [6.5, 25.5].forEach((cx) => {
    ctx.beginPath();
    ctx.arc(cx, 23, 4.2, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

/** Small seeded generator so the QR and barcode look the same on every load. */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function front(region: Region, font: string) {
  const p = people[region];
  const r = regionConfig[region];
  const [c, ctx] = canvas(W, H);

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  // header band
  const g = ctx.createLinearGradient(0, 0, W, 560);
  g.addColorStop(0, "#7B60FF");
  g.addColorStop(1, BRAND_DEEP);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 560);
  ctx.fillStyle = "rgba(255,255,255,0.07)";
  [
    [880, 120, 260],
    [120, 520, 220],
    [760, 560, 140],
  ].forEach(([x, y, rad]) => {
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  for (let y = 220; y < 520; y += 36) for (let x = 600; x < 980; x += 36) ctx.fillRect(x, y, 4, 4);

  // slot reinforcement around the lanyard hole
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 3;
  roundRect(ctx, W / 2 - 130, 52, 260, 66, 33);
  ctx.stroke();

  logoMark(ctx, 72, 176, 64, "#ffffff");
  ctx.fillStyle = "#ffffff";
  ctx.font = `600 52px ${font}`;
  ctx.fillText("loyaltri", 150, 230);
  ctx.font = `600 24px ${font}`;
  roundRect(ctx, W - 230, 186, 158, 52, 26);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.fillText("STAFF", W - 151, 221);
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = `500 30px ${font}`;
  ctx.fillText(p.company, 72, 320);

  // avatar
  const cx = W / 2;
  const cy = 560;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(cx, cy, 168, 0, Math.PI * 2);
  ctx.fill();
  const ag = ctx.createLinearGradient(cx - 150, cy - 150, cx + 150, cy + 150);
  ag.addColorStop(0, "#9C88FE");
  ag.addColorStop(1, BRAND);
  ctx.fillStyle = ag;
  ctx.beginPath();
  ctx.arc(cx, cy, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `600 120px ${font}`;
  ctx.textAlign = "center";
  ctx.fillText(p.initials, cx, cy + 42);

  // identity
  ctx.fillStyle = INK;
  ctx.font = `600 84px ${font}`;
  ctx.fillText(p.name, cx, 840);
  ctx.fillStyle = MUTED;
  ctx.font = `500 40px ${font}`;
  ctx.fillText(p.role, cx, 900);
  ctx.fillStyle = BRAND;
  ctx.font = `600 32px ${font}`;
  ctx.fillText(`${p.dept} · ${r.city}`, cx, 954);
  ctx.textAlign = "left";

  // details
  ctx.strokeStyle = "#ECECF3";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(72, 1010);
  ctx.lineTo(W - 72, 1010);
  ctx.stroke();
  const cols: [string, string][] = [
    ["EMPLOYEE ID", p.id],
    ["JOINED", "01 Dec 2026"],
    ["SHIFT", "General"],
  ];
  cols.forEach(([k, v], i) => {
    const x = 72 + i * 300;
    ctx.fillStyle = MUTED;
    ctx.font = `600 22px ${font}`;
    ctx.fillText(k, x, 1068);
    ctx.fillStyle = INK;
    ctx.font = `600 38px ${font}`;
    ctx.fillText(v, x, 1116);
  });

  // check-in strip
  roundRect(ctx, 72, 1176, W - 144, 186, 36);
  ctx.fillStyle = "#F3F0FF";
  ctx.fill();
  ctx.fillStyle = BRAND;
  ctx.beginPath();
  ctx.arc(126, 1240, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = `600 38px ${font}`;
  ctx.fillText("Checked in 08:56", 156, 1252);
  ctx.fillStyle = MUTED;
  ctx.font = `500 28px ${font}`;
  ctx.fillText(`${p.site} · geo-verified`, 112, 1310);
  const rand = seeded(region === "ae" ? 11 : 23);
  let x = W - 360;
  ctx.fillStyle = INK;
  while (x < W - 110) {
    const w = 3 + Math.floor(rand() * 9);
    ctx.fillRect(x, 1206, w, 126);
    x += w + 4 + Math.floor(rand() * 7);
  }
  return c;
}

function back(region: Region, font: string) {
  const p = people[region];
  const [c, ctx] = canvas(W, H);
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 620, 40, W / 2, 620, 720);
  glow.addColorStop(0, "rgba(105,75,253,0.55)");
  glow.addColorStop(1, "rgba(105,75,253,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "rgba(255,255,255,0.25)";
  ctx.lineWidth = 3;
  roundRect(ctx, W / 2 - 130, 52, 260, 66, 33);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = `600 64px ${font}`;
  ctx.fillText("Scan to check in", W / 2, 250);
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.font = `500 30px ${font}`;
  ctx.fillText("Kiosk, face ID or the Loyaltri app", W / 2, 302);

  // QR-style code
  const size = 560;
  const qx = (W - size) / 2;
  const qy = 360;
  roundRect(ctx, qx, qy, size, size, 44);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  const n = 25;
  const pad = 48;
  const m = (size - pad * 2) / n;
  const rand = seeded(region === "ae" ? 7 : 19);
  const finder = (fx: number, fy: number) => {
    const X = qx + pad + fx * m;
    const Y = qy + pad + fy * m;
    ctx.fillStyle = INK;
    roundRect(ctx, X, Y, m * 7, m * 7, m * 1.6);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, X + m, Y + m, m * 5, m * 5, m * 1.1);
    ctx.fill();
    ctx.fillStyle = BRAND;
    roundRect(ctx, X + m * 2, Y + m * 2, m * 3, m * 3, m * 0.8);
    ctx.fill();
  };
  ctx.fillStyle = INK;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const inFinder = (i < 8 && j < 8) || (i > n - 9 && j < 8) || (i < 8 && j > n - 9);
      const inLogo = i > 9 && i < 15 && j > 9 && j < 15;
      if (inFinder || inLogo || rand() < 0.52) continue;
      roundRect(ctx, qx + pad + i * m + 1, qy + pad + j * m + 1, m - 2, m - 2, m * 0.3);
      ctx.fill();
    }
  }
  finder(0, 0);
  finder(n - 7, 0);
  finder(0, n - 7);
  roundRect(ctx, qx + pad + 10 * m, qy + pad + 10 * m, m * 5, m * 5, m * 1.4);
  ctx.fillStyle = BRAND;
  ctx.fill();
  logoMark(ctx, qx + pad + 10.6 * m, qy + pad + 10.4 * m, m * 3.8, "#ffffff");

  // access zones
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.font = `600 22px ${font}`;
  ctx.fillText("ACCESS", W / 2, 1012);
  const zones = ["HQ · Floor 3", "Warehouse", "Client sites"];
  ctx.font = `500 30px ${font}`;
  const widths = zones.map((z) => ctx.measureText(z).width + 56);
  const total = widths.reduce((a, b) => a + b, 0) + 20 * (zones.length - 1);
  let x = (W - total) / 2;
  zones.forEach((z, i) => {
    roundRect(ctx, x, 1040, widths[i], 64, 32);
    ctx.fillStyle = "rgba(255,255,255,0.1)";
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(z, x + widths[i] / 2, 1083);
    x += widths[i] + 20;
  });

  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.font = `500 26px ${font}`;
  ctx.fillText(`If found, please return to ${p.company} HR.`, W / 2, 1236);
  ctx.fillStyle = "#B9A9FF";
  ctx.font = `600 28px ${font}`;
  ctx.fillText("Powered by Loyaltri", W / 2, 1300);
  return c;
}

function strap(font: string) {
  const [c, ctx] = canvas(1800, 200);
  ctx.fillStyle = BRAND;
  ctx.fillRect(0, 0, 1800, 200);
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 10]);
  [18, 182].forEach((y) => {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1800, y);
    ctx.stroke();
  });
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.font = `700 84px ${font}`;
  ctx.textBaseline = "middle";
  let x = 30;
  while (x < 1800) {
    ctx.fillText("loyaltri", x, 104);
    x += ctx.measureText("loyaltri").width + 40;
    ctx.beginPath();
    ctx.arc(x - 20, 104, 7, 0, Math.PI * 2);
    ctx.fill();
    x += 30;
  }
  return c;
}

export interface BadgeArt {
  front: HTMLCanvasElement;
  back: HTMLCanvasElement;
  strap: HTMLCanvasElement;
}

/** Wait for an idle moment (or at most `timeout` ms) so drawing never lands mid-scroll frame. */
function idle(timeout = 500) {
  return new Promise<void>((resolve) => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(() => resolve(), { timeout });
    else setTimeout(resolve, 16);
  });
}

/**
 * Paints the three textures in separate idle slices and returns the canvases themselves
 * (no PNG encode/decode round trip). <Lanyard /> accepts canvases as image sources.
 */
export async function makeBadgeArt(region: Region, font: string): Promise<BadgeArt> {
  await idle();
  const f = front(region, font);
  await idle();
  const b = back(region, font);
  await idle();
  const s = strap(font);
  return { front: f, back: b, strap: s };
}
