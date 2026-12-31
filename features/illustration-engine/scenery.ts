import type { Scene } from "../../templates/types.ts";

/**
 * Original code-drawn backdrops used where a page has no illustration yet. Vector
 * drawing, so sharp at any print size. They are scenery only, without characters.
 */
export function drawScenery(ctx: CanvasRenderingContext2D, scene: Scene, palette: [string, string, string], seed: number, w: number, h: number) {
  let n = seed * 9301 + 49297;
  const rand = () => (n = (n * 9301 + 49297) % 233280) / 233280;
  const [sky, ground, accent] = palette;
  const fill = (color: string, path: () => void, alpha = 1) => {
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.beginPath(); path(); ctx.fill(); ctx.restore();
  };
  const circle = (x: number, y: number, r: number, c: string, a = 1) => fill(c, () => ctx.arc(x * w, y * h, r * w, 0, Math.PI * 2), a);
  const hill = (base: number, amp: number, color: string, alpha = 1) => fill(color, () => {
    ctx.moveTo(0, h);
    const shift = rand() * 6;
    for (let x = 0; x <= 1.001; x += 0.05) ctx.lineTo(x * w, (base + Math.sin(x * 5 + shift) * amp) * h);
    ctx.lineTo(w, h);
  }, alpha);
  const triangle = (x: number, y: number, bw: number, th: number, c: string) => fill(c, () => {
    ctx.moveTo((x - bw / 2) * w, y * h); ctx.lineTo(x * w, (y - th) * h); ctx.lineTo((x + bw / 2) * w, y * h);
  });
  const rect = (x: number, y: number, rw: number, rh: number, c: string, a = 1) => fill(c, () => ctx.rect(x * w, y * h, rw * w, rh * h), a);
  const dots = (count: number, maxY: number, r: number, c: string) => {
    for (let i = 0; i < count; i++) circle(rand(), rand() * maxY, r * (0.4 + rand()), c, 0.85);
  };

  const g = ctx.createLinearGradient(0, 0, 0, h);
  const dark = scene === "space" || scene === "night";
  g.addColorStop(0, dark ? "#161336" : sky);
  g.addColorStop(1, dark ? ground : "#fff8ea");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  if (dark) dots(70, 0.7, 0.004, "#fff6d5");
  circle(0.15 + rand() * 0.7, 0.14 + rand() * 0.12, 0.07, dark ? "#fdf3c7" : accent, 0.9);

  if (scene === "underwater") {
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) rect(rand(), 0, 0.05, 1, "#ffffff", 0.08);
    dots(40, 1, 0.008, "#e8fbff");
    hill(0.82, 0.04, ground);
    for (let i = 0; i < 22; i++) circle(rand(), 0.86 + rand() * 0.12, 0.02 + rand() * 0.035, accent, 0.85);
    return;
  }
  if (scene === "stage") {
    ctx.fillStyle = "#3b1622"; ctx.fillRect(0, 0, w, h);
    fill(accent, () => { ctx.moveTo(0.4 * w, 0); ctx.lineTo(0.6 * w, 0); ctx.lineTo(0.85 * w, h); ctx.lineTo(0.15 * w, h); }, 0.18);
    for (let i = 0; i < 5; i++) { rect(i * 0.045, 0, 0.05, 1, i % 2 ? ground : "#96404f"); rect(0.95 - i * 0.045, 0, 0.05, 1, i % 2 ? ground : "#96404f"); }
    rect(0, 0.84, 1, 0.16, "#8a5a3b");
    return;
  }
  if (scene === "sky") {
    for (let i = 0; i < 40; i++) circle(rand(), 0.55 + rand() * 0.45, 0.04 + rand() * 0.08, "#ffffff", 0.55);
    hill(0.93, 0.02, ground);
    return;
  }
  if (scene === "city" || scene === "town" || scene === "night") {
    for (let x = 0; x < 1; x += 0.11) {
      const top = 0.38 + rand() * 0.3;
      rect(x, top, 0.1, 1 - top, ground, 0.9);
      for (let y = top + 0.04; y < 0.82; y += 0.07) if (rand() > 0.35) rect(x + 0.03, y, 0.035, 0.035, "#ffe39a");
    }
    rect(0, 0.86, 1, 0.14, "#5b5268");
    return;
  }
  if (scene === "sea") {
    hill(0.6, 0.015, sky);
    fill(ground, () => ctx.ellipse(0.72 * w, 0.62 * h, 0.18 * w, 0.06 * h, 0, Math.PI, 0));
    for (let i = 0; i < 4; i++) hill(0.66 + i * 0.09, 0.015, i % 2 ? "#2a7f9e" : "#3b9ab8");
    return;
  }

  hill(0.62, 0.05, ground, 0.45);
  if (scene === "castle" || scene === "rainbow" || scene === "snow") {
    if (scene === "rainbow") ["#e63946", "#f4a261", "#ffd166", "#57cc99", "#4895ef", "#9d4edd"].forEach((c, i) => {
      ctx.strokeStyle = c; ctx.lineWidth = 0.022 * w; ctx.beginPath(); ctx.arc(0.5 * w, 0.68 * h, (0.46 - i * 0.022) * w, Math.PI, 0); ctx.stroke();
    });
    [[0.36, 0.3], [0.5, 0.4], [0.64, 0.33]].forEach(([x, th]) => {
      rect(x - 0.055, 0.68 - th, 0.11, th, "#d9d3ea");
      triangle(x, 0.68 - th, 0.15, 0.11, accent);
      rect(x - 0.012, 0.68 - th * 0.6, 0.024, 0.05, ground);
    });
  }
  if (scene === "space") {
    circle(0.8, 0.22, 0.09, "#4895ef"); circle(0.775, 0.205, 0.035, "#57cc99");
    hill(0.72, 0.03, "#b9bcc8");
    for (let i = 0; i < 14; i++) circle(rand(), 0.77 + rand() * 0.2, 0.012 + rand() * 0.025, "#9a9dab");
    return;
  }
  hill(0.74, 0.04, ground);
  if (scene === "jungle" || scene === "forest") {
    for (let i = 0; i < 9; i++) {
      const x = i < 5 ? i * 0.07 : 0.68 + (i - 5) * 0.09;
      rect(x, 0.35, 0.025, 0.45, "#6b4a2f");
      for (let k = 0; k < 4; k++) circle(x + rand() * 0.08 - 0.03, 0.3 + rand() * 0.14, 0.07, ground, 0.92);
    }
    dots(12, 0.8, 0.008, accent);
  }
  if (scene === "snow") { hill(0.82, 0.03, "#ffffff"); dots(90, 1, 0.005, "#ffffff"); }
  if (scene === "garden" || scene === "meadow") for (let i = 0; i < 55; i++) {
    const x = rand(), y = 0.77 + rand() * 0.2;
    circle(x, y, 0.014, i % 3 ? accent : "#ffffff"); circle(x, y, 0.005, "#ffd166");
  }
  if (scene === "track") {
    rect(0, 0.78, 1, 0.16, "#4a4e57");
    for (let x = 0; x < 1; x += 0.12) rect(x, 0.855, 0.06, 0.012, "#ffffff");
    for (let x = 0; x < 1; x += 0.05) rect(x, 0.94, 0.025, 0.025, "#111111");
  }
  if (scene === "field") {
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 0.008 * w; ctx.strokeRect(0.6 * w, 0.58 * h, 0.3 * w, 0.18 * h);
    circle(0.3, 0.85, 0.045, "#ffffff"); circle(0.3, 0.85, 0.014, "#222222");
  }
  if (scene === "workshop") {
    rect(0, 0, 1, 1, "#8d6a4a", 0.55); rect(0, 0.76, 1, 0.05, "#5a3d28"); rect(0, 0.81, 1, 0.19, "#7a5538");
    for (let i = 0; i < 6; i++) rect(0.05 + i * 0.16, 0.14 + rand() * 0.2, 0.1, 0.12, "#f4ecd6", 0.85);
    circle(0.82, 0.55, 0.16, accent, 0.25);
  }
}
