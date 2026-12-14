export type Img = HTMLImageElement | HTMLCanvasElement | ImageBitmap;

export type StyleId = "chantier" | "net" | "elegant";
export type TransitionId = "volet" | "glisse" | "fondu" | "flash";
export type FormatId = "916" | "45";

export interface DetailPoint {
  /** position horizontale dans la photo, de 0 à 1 */
  u: number;
  /** position verticale dans la photo, de 0 à 1 */
  v: number;
  label: string;
}

export interface RenderPair {
  before: Img;
  after: Img;
  room: string;
  details: DetailPoint[];
}

export interface Brand {
  name: string;
  phone: string;
  title: string;
  hook: string;
  cta: string;
  site: string;
  color: string;
  logo: Img | null;
}

export interface VideoOptions {
  style: StyleId;
  transition: TransitionId;
  format: FormatId;
  /** multiplicateur de durée : 0.8 dynamique, 1 normal, 1.25 posé */
  pace: number;
  watermark: boolean;
}

export interface Fonts {
  display: string;
  text: string;
  serif: string;
}
