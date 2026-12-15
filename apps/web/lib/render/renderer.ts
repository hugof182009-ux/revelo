import { buildTimeline, segmentAt, type Segment, type Timeline } from "./timeline";
import type { Brand, Fonts, FormatId, Img, RenderPair, VideoOptions } from "./types";

export const FORMAT_SIZE: Record<FormatId, { w: number; h: number }> = {
  "916": { w: 1080, h: 1920 },
  "45": { w: 1080, h: 1350 },
};

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** Couleur de texte lisible sur un fond donné. */
export function inkOn(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? "#141414" : "#ffffff";
}

function size(img: Img): { w: number; h: number } {
  if (img instanceof HTMLImageElement) return { w: img.naturalWidth, h: img.naturalHeight };
  return { w: img.width, h: img.height };
}

type Rect = [number, number, number, number];

/**
 * Dessine la vidéo image par image sur un canvas.
 * Le même rendu sert à l'aperçu et à l'enregistrement dans le navigateur.
 */
export class VideoRenderer {
  private readonly cx: CanvasRenderingContext2D;
  private W = 1080;
  private H = 1920;
  private pairs: RenderPair[] = [];
  private brand!: Brand;
  private opts!: VideoOptions;
  private tl!: Timeline;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly fonts: Fonts,
  ) {
    const cx = canvas.getContext("2d");
    if (!cx) throw new Error("Canvas 2D indisponible");
    this.cx = cx;
  }

  setScene(pairs: RenderPair[], brand: Brand, opts: VideoOptions): void {
    this.pairs = pairs;
    this.brand = brand;
    this.opts = opts;
    const { w, h } = FORMAT_SIZE[opts.format];
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.W = w;
    this.H = h;
    this.tl = buildTimeline(pairs, opts.pace);
  }

  /** Faux tant que setScene n'a pas été appelé : rien à dessiner. */
  get hasScene(): boolean {
    return this.tl !== undefined;
  }

  get duration(): number {
    return this.tl.total;
  }

  /** Segment de la vidéo affiché au temps t (sert au film piloté par le défilement). */
  segmentAt(t: number): { segment: Segment; progress: number } {
    return segmentAt(this.tl, t);
  }

  /** Temps (s) au milieu de la comparaison avant/après : sert à l'image fixe. */
  get splitTime(): number {
    const s = this.tl.segments.find((x) => x.kind === "split")!;
    return s.start + s.duration * 0.8;
  }

  draw(t: number): void {
    const { segment, progress } = segmentAt(this.tl, t);
    const cx = this.cx;
    cx.save();
    cx.fillStyle = "#000";
    cx.fillRect(0, 0, this.W, this.H);
    this.drawSegment(segment, progress);
    cx.restore();
    this.stripes();
    if (this.opts.watermark) this.watermark(segment.kind === "end");
  }

  // ---------- segments ----------

  private drawSegment(seg: Segment, p: number): void {
    const pr = this.pairs[seg.pair]!;
    const title = pr.room || this.brand.title;
    switch (seg.kind) {
      case "intro":
        return this.intro(pr, p);
      case "before":
        this.cam(pr.before, 1 + 0.08 * p, 0.5, 0.5);
        this.topOverlay(title, "Avant", false);
        return this.bottomOverlay();
      case "transition":
        this.transition(pr, ease(p));
        this.topOverlay(title, p < 0.5 ? "Avant" : "Après", p >= 0.5);
        return this.bottomOverlay();
      case "after":
        this.cam(pr.after, 1.1 - 0.1 * ease(p), 0.5, 0.5);
        this.topOverlay(title, "Après", true);
        return this.bottomOverlay();
      case "detail":
        return this.detail(pr, seg.detail ?? 0, p);
      case "split":
        return this.split(this.pairs[0]!, p);
      case "end":
        return this.endCard(p);
    }
  }

  // ---------- outils de dessin ----------

  private get isChantier() { return this.opts.style === "chantier"; }
  private get isElegant() { return this.opts.style === "elegant"; }
  private get pad() { return this.isChantier ? 60 : 0; }

  private displayFont(px: number): string {
    if (this.isElegant) return `400 ${px}px ${this.fonts.serif}`;
    if (this.isChantier) return `400 ${Math.round(px * 1.12)}px ${this.fonts.display}`;
    return `900 ${px}px ${this.fonts.text}`;
  }
  private textFont(weight: number, px: number): string {
    return `${weight} ${px}px ${this.fonts.text}`;
  }
  private up(t: string): string {
    return this.isChantier ? t.toUpperCase() : t;
  }

  private cam(img: Img, z: number, u: number, v: number, R?: Rect) {
    const [rx, ry, rw, rh] = R ?? [0, 0, this.W, this.H];
    const { w: iw, h: ih } = size(img);
    const s = Math.max(rw / iw, rh / ih) * z;
    const w = iw * s, h = ih * s;
    const x = clamp(rx + rw / 2 - u * w, rx + rw - w, rx);
    const y = clamp(ry + rh / 2 - v * h, ry + rh - h, ry);
    this.cx.drawImage(img, x, y, w, h);
    return { x, y, w, h };
  }

  private lines(t: string, maxW: number, max: number): string[] {
    const out: string[] = [];
    let line = "";
    for (const w of t.trim().split(/\s+/)) {
      if (!w) continue;
      const test = line ? `${line} ${w}` : w;
      if (this.cx.measureText(test).width > maxW && line) {
        out.push(line);
        line = w;
      } else line = test;
    }
    if (line) out.push(line);
    return out.slice(0, max);
  }

  private wrap(t: string, x: number, y: number, maxW: number, lh: number, max = 3): number {
    const ls = this.lines(t, maxW, max);
    ls.forEach((s, i) => this.cx.fillText(s, x, y + i * lh));
    return y + ls.length * lh;
  }

  private pill(text: string, x: number, y: number, fs: number, bg: string, fg: string, center = false): number {
    const cx = this.cx;
    const t = this.up(text);
    cx.font = this.isElegant
      ? `400 ${fs}px ${this.fonts.serif}`
      : this.isChantier
        ? `400 ${Math.round(fs * 1.1)}px ${this.fonts.display}`
        : this.textFont(900, fs);
    const w = cx.measureText(t).width + fs * 1.2;
    const h = fs * 1.6;
    const X = center ? x - w / 2 : x;
    cx.beginPath();
    cx.roundRect(X, y, w, h, this.isChantier ? 6 : h / 2);
    if (this.isElegant) {
      cx.fillStyle = "rgba(0,0,0,.35)";
      cx.fill();
      cx.strokeStyle = bg;
      cx.lineWidth = 3;
      cx.stroke();
      cx.fillStyle = "#fff";
    } else {
      cx.fillStyle = bg;
      cx.fill();
      cx.fillStyle = fg;
    }
    cx.textBaseline = "middle";
    cx.textAlign = "center";
    cx.fillText(t, X + w / 2, y + h / 2 + fs * 0.06);
    cx.textBaseline = "alphabetic";
    cx.textAlign = "left";
    return h;
  }

  private stripes() {
    if (!this.isChantier) return;
    const cx = this.cx;
    for (const y0 of [0, this.H - 34]) {
      cx.save();
      cx.beginPath();
      cx.rect(0, y0, this.W, 34);
      cx.clip();
      cx.fillStyle = "#141414";
      cx.fillRect(0, y0, this.W, 34);
      cx.fillStyle = this.brand.color;
      for (let x = -60; x < this.W + 60; x += 70) {
        cx.beginPath();
        cx.moveTo(x, y0 + 34);
        cx.lineTo(x + 34, y0);
        cx.lineTo(x + 68, y0);
        cx.lineTo(x + 34, y0 + 34);
        cx.fill();
      }
      cx.restore();
    }
  }

  private topOverlay(text: string, label: string, on: boolean) {
    const cx = this.cx;
    const g = cx.createLinearGradient(0, 0, 0, 580);
    g.addColorStop(0, "rgba(0,0,0,.75)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    cx.fillStyle = g;
    cx.fillRect(0, 0, this.W, 580);
    cx.fillStyle = "#fff";
    cx.font = this.displayFont(64);
    const y = this.wrap(this.up(text), 64, 140 + this.pad, this.W - 128, this.isChantier ? 78 : 76, 2);
    const c = this.brand.color;
    this.pill(label, 64, y + 14, 50, on ? c : "#fff", on ? inkOn(c) : "#141414");
  }

  private bottomOverlay() {
    const cx = this.cx;
    const g = cx.createLinearGradient(0, this.H - 580, 0, this.H);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,.8)");
    cx.fillStyle = g;
    cx.fillRect(0, this.H - 580, this.W, 580);
    cx.fillStyle = "#fff";
    cx.font = this.displayFont(58);
    cx.fillText(this.up(this.brand.name), 64, this.H - 300 - this.pad / 2);
    if (this.brand.phone) {
      this.pill(this.brand.phone, 64, this.H - 262 - this.pad / 2, 46, this.brand.color, inkOn(this.brand.color));
    }
  }

  private transition(pr: RenderPair, p: number) {
    const cx = this.cx, W = this.W, H = this.H, c = this.brand.color;
    switch (this.opts.transition) {
      case "fondu":
        this.cam(pr.before, 1.08, 0.5, 0.5);
        cx.globalAlpha = p;
        this.cam(pr.after, 1.1, 0.5, 0.5);
        cx.globalAlpha = 1;
        return;
      case "glisse":
        cx.save(); cx.translate(-p * W, 0); this.cam(pr.before, 1.08, 0.5, 0.5); cx.restore();
        cx.save(); cx.translate(W * (1 - p), 0); this.cam(pr.after, 1.1, 0.5, 0.5); cx.restore();
        return;
      case "flash":
        if (p < 0.5) this.cam(pr.before, 1.08 + 0.5 * p, 0.5, 0.5);
        else this.cam(pr.after, 1.2 - 0.2 * (p - 0.5), 0.5, 0.5);
        cx.fillStyle = "#fff";
        cx.globalAlpha = clamp(1 - Math.abs(p - 0.5) * 4, 0, 1);
        cx.fillRect(0, 0, W, H);
        cx.globalAlpha = 1;
        return;
      case "volet": {
        this.cam(pr.before, 1.08, 0.5, 0.5);
        const x = p * W;
        cx.save(); cx.beginPath(); cx.rect(0, 0, x, H); cx.clip(); this.cam(pr.after, 1.1, 0.5, 0.5); cx.restore();
        const ch = this.isChantier;
        cx.fillStyle = ch ? "#141414" : "#fff";
        cx.fillRect(x - 6, 0, 12, H);
        cx.fillStyle = c;
        cx.beginPath();
        if (ch) cx.roundRect(x - 50, H / 2 - 50, 100, 100, 10);
        else cx.arc(x, H / 2, 54, 0, Math.PI * 2);
        cx.fill();
        cx.strokeStyle = ch ? "#141414" : "#fff";
        cx.lineWidth = 8;
        cx.stroke();
        cx.fillStyle = inkOn(c);
        cx.beginPath();
        cx.moveTo(x - 12, H / 2 - 18); cx.lineTo(x - 30, H / 2); cx.lineTo(x - 12, H / 2 + 18);
        cx.moveTo(x + 12, H / 2 - 18); cx.lineTo(x + 30, H / 2); cx.lineTo(x + 12, H / 2 + 18);
        cx.fill();
      }
    }
  }

  private detail(pr: RenderPair, j: number, p: number) {
    const cx = this.cx, W = this.W, H = this.H, c = this.brand.color;
    const d = pr.details[j];
    if (!d) return;
    const prev = j > 0 ? pr.details[j - 1]! : { u: 0.5, v: 0.5 };
    const z0 = j > 0 ? 2.2 : 1;
    const m = ease(clamp(p / 0.4, 0, 1));
    const z = z0 + (2.2 - z0) * m + 0.05 * p;
    const frame = this.cam(pr.after, z, prev.u + (d.u - prev.u) * m, prev.v + (d.v - prev.v) * m);
    const px = frame.x + d.u * frame.w, py = frame.y + d.v * frame.h;
    this.topOverlay(pr.room || this.brand.title, `Détail ${j + 1}/${pr.details.length}`, true);

    const a = clamp((p - 0.38) / 0.15, 0, 1);
    if (!a) return;
    const ch = this.isChantier, el = this.isElegant;
    cx.globalAlpha = a;
    const r = 78 + 8 * Math.sin(p * 12);
    cx.lineWidth = 10;
    cx.strokeStyle = "#fff";
    cx.beginPath();
    if (ch) cx.rect(px - r, py - r, 2 * r, 2 * r); else cx.arc(px, py, r, 0, Math.PI * 2);
    cx.stroke();
    cx.lineWidth = 6;
    cx.strokeStyle = c;
    cx.beginPath();
    if (ch) cx.rect(px - r + 12, py - r + 12, 2 * r - 24, 2 * r - 24); else cx.arc(px, py, r - 12, 0, Math.PI * 2);
    cx.stroke();

    const chh = 200;
    const low = py > H * 0.55;
    const cy = (low ? Math.min(420 + this.pad, py - r - chh - 40) : H - chh - 110 - this.pad) + (1 - a) * (low ? -40 : 40);
    cx.fillStyle = el ? "rgba(20,20,20,.82)" : ch ? "#141414" : "#fff";
    cx.beginPath();
    cx.roundRect(48, cy, W - 96, chh, ch ? 8 : 28);
    cx.fill();
    if (ch) { cx.fillStyle = c; cx.fillRect(48, cy, 14, chh); }
    cx.fillStyle = c;
    cx.beginPath();
    if (ch) cx.roundRect(92, cy + chh / 2 - 44, 88, 88, 8); else cx.arc(128, cy + chh / 2, 44, 0, Math.PI * 2);
    cx.fill();
    cx.fillStyle = inkOn(c);
    cx.font = ch ? `400 56px ${this.fonts.display}` : this.textFont(900, 46);
    cx.textAlign = "center";
    cx.textBaseline = "middle";
    cx.fillText(String(j + 1), ch ? 136 : 128, cy + chh / 2 + 2);
    cx.textAlign = "left";
    cx.textBaseline = "alphabetic";
    cx.fillStyle = el || ch ? "#fff" : "#141414";
    cx.font = this.displayFont(54);
    const ls = this.lines(this.up(d.label), W - 300, 2);
    const ty = cy + chh / 2 - (ls.length - 1) * 32 + 18;
    ls.forEach((s, i) => cx.fillText(s, 210, ty + i * 64));
    cx.globalAlpha = 1;
  }

  private split(pr: RenderPair, p: number) {
    const cx = this.cx, W = this.W, H = this.H, c = this.brand.color;
    const vertical = H / W > 1.4;
    const R1: Rect = vertical ? [0, 0, W, H / 2] : [0, 0, W / 2, H];
    const R2: Rect = vertical ? [0, H / 2, W, H / 2] : [W / 2, 0, W / 2, H];
    const e = ease(clamp(p / 0.3, 0, 1));
    cx.save(); cx.beginPath(); cx.rect(...R1); cx.clip(); this.cam(pr.before, 1.04 + 0.04 * p, 0.5, 0.5, R1); cx.restore();
    cx.save(); cx.beginPath(); cx.rect(R2[0], R2[1], vertical ? R2[2] : R2[2] * e, vertical ? R2[3] * e : R2[3]); cx.clip();
    this.cam(pr.after, 1.04 + 0.04 * p, 0.5, 0.5, R2); cx.restore();
    cx.fillStyle = this.isChantier ? "#141414" : c;
    if (vertical) cx.fillRect(0, H / 2 - 9, W, 18); else cx.fillRect(W / 2 - 9, 0, 18, H);
    if (this.isChantier) {
      cx.fillStyle = c;
      if (vertical) cx.fillRect(0, H / 2 - 4, W, 8); else cx.fillRect(W / 2 - 4, 0, 8, H);
    }
    this.pill("Avant", R1[0] + 40, R1[1] + 40 + this.pad, 48, "#fff", "#141414");
    cx.globalAlpha = e;
    this.pill("Après", R2[0] + 40, R2[1] + 40, 48, c, inkOn(c));
    cx.globalAlpha = 1;
  }

  private endCard(p: number) {
    const cx = this.cx, W = this.W, H = this.H, b = this.brand;
    const el = this.isElegant, ch = this.isChantier;
    const bg = el ? "#141414" : b.color;
    const fg = el ? "#fff" : inkOn(b.color);
    cx.fillStyle = bg;
    cx.fillRect(0, 0, W, H);
    const a = ease(clamp(p / 0.3, 0, 1));
    cx.globalAlpha = a;
    let y = H * (H / W > 1.4 ? 0.24 : 0.16) + (1 - a) * 40;
    if (b.logo) {
      const { w: iw, h: ih } = size(b.logo);
      const r = Math.min(440 / iw, 260 / ih), w = iw * r, h = ih * r;
      cx.fillStyle = "#fff";
      cx.beginPath();
      cx.roundRect(W / 2 - w / 2 - 30, y - 30, w + 60, h + 60, ch ? 10 : 28);
      cx.fill();
      cx.drawImage(b.logo, W / 2 - w / 2, y, w, h);
      y += h + 150;
    } else y += 90;
    cx.fillStyle = fg;
    cx.textAlign = "center";
    cx.font = this.displayFont(el ? 110 : 100);
    y = this.wrap(this.up(b.name), W / 2, y, W - 140, ch ? 120 : 112, 2);
    if (el) { cx.fillStyle = b.color; cx.fillRect(W / 2 - 80, y - 30, 160, 6); cx.fillStyle = fg; }
    cx.font = this.textFont(600, 48);
    cx.globalAlpha = a * 0.85;
    y = this.wrap(b.title, W / 2, y + 30, W - 160, 60, 2);
    cx.globalAlpha = a;
    y += 60;
    if (b.cta) y += (el ? this.pill(b.cta, W / 2, y, 56, b.color, "#fff", true) : this.pill(b.cta, W / 2, y, 56, fg, bg, true)) + 40;
    cx.fillStyle = fg;
    cx.textAlign = "center";
    cx.font = ch ? `400 110px ${this.fonts.display}` : this.textFont(900, 92);
    cx.fillText(b.phone, W / 2, y + 90);
    if (b.site) {
      cx.font = this.textFont(600, 44);
      cx.globalAlpha = a * 0.85;
      cx.fillText(b.site, W / 2, y + 170);
    }
    cx.textAlign = "left";
    cx.globalAlpha = 1;
  }

  private intro(pr: RenderPair, p: number) {
    const cx = this.cx, W = this.W, H = this.H, c = this.brand.color;
    this.cam(pr.before, 1.16 - 0.06 * p, 0.5, 0.5);
    cx.fillStyle = "rgba(0,0,0,.58)";
    cx.fillRect(0, 0, W, H);
    const e = ease(clamp(p / 0.35, 0, 1));
    cx.globalAlpha = e;
    cx.fillStyle = "#fff";
    cx.textAlign = "center";
    cx.font = this.displayFont(this.isElegant ? 104 : 96);
    let y = this.wrap(this.up(this.brand.hook), W / 2, H * 0.36 + (1 - e) * 60, W - 140, this.isChantier ? 118 : 108, 3);
    cx.font = this.textFont(600, 48);
    y = this.wrap(pr.room || this.brand.title, W / 2, y + 30, W - 160, 60, 2);
    this.pill("Avant / Après", W / 2, y + 40, 50, c, inkOn(c), true);
    cx.globalAlpha = 1;
    cx.textAlign = "left";
  }

  private watermark(onEndCard: boolean) {
    const cx = this.cx, W = this.W;
    const dark = onEndCard && !this.isElegant && inkOn(this.brand.color) === "#141414";
    cx.font = this.textFont(700, 30);
    const label = "Fait avec RÉVÉLO";
    const tw = cx.measureText(label).width;
    const x0 = W / 2 - (tw + 44) / 2;
    const yb = this.H - 60 - this.pad / 2;
    if (!onEndCard) {
      cx.fillStyle = "rgba(0,0,0,.5)";
      cx.beginPath();
      cx.roundRect(x0 - 16, yb - 40, tw + 76, 56, 10);
      cx.fill();
    }
    cx.save();
    cx.globalAlpha = 0.9;
    cx.translate(x0, yb - 28);
    cx.scale(34 / 120, 34 / 120);
    cx.fillStyle = "#FFC400";
    cx.beginPath(); cx.roundRect(0, 0, 120, 120, 12); cx.fill();
    cx.fillStyle = "#2A2A28";
    cx.beginPath(); cx.roundRect(0, 0, 60, 120, [12, 0, 0, 12]); cx.fill();
    cx.restore();
    cx.fillStyle = dark ? "#141414" : "#fff";
    cx.globalAlpha = 0.85;
    cx.fillText(label, x0 + 44, yb);
    cx.globalAlpha = 1;
  }
}

/** Lit les familles de polices chargées par next/font (variables CSS de <html>). */
export function readFonts(): Fonts {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  return {
    display: v("--font-anton", "Impact, sans-serif"),
    text: v("--font-archivo", "system-ui, sans-serif"),
    serif: v("--font-serif", "Georgia, serif"),
  };
}

export async function fontsReady(f: Fonts): Promise<void> {
  try {
    await Promise.all([
      document.fonts.load(`400 60px ${f.display}`),
      document.fonts.load(`900 60px ${f.text}`),
      document.fonts.load(`600 40px ${f.text}`),
      document.fonts.load(`400 60px ${f.serif}`),
    ]);
  } catch {
    /* les polices de secours suffisent */
  }
}
