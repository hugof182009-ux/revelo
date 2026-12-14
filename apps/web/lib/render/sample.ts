import type { DetailPoint } from "./types";

/** Photos d'illustration (Unsplash) utilisées tant que l'artisan n'a pas mis les siennes. */
export const SAMPLE_BEFORE = "/images/exemple-avant.webp";
export const SAMPLE_AFTER = "/images/exemple-apres.webp";

export const SAMPLE_DETAILS: DetailPoint[] = [
  { u: 0.41, v: 0.36, label: "Douche à l’italienne" },
  { u: 0.07, v: 0.28, label: "Niche carrelée" },
  { u: 0.92, v: 0.62, label: "Meuble vasque noir" },
];

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    // Photos du stockage (autre domaine) : sans CORS, le canvas serait bloqué à l'export.
    if (/^https?:/.test(src)) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Image illisible"));
    img.src = src;
  });
}

export function loadFile(file: File): Promise<HTMLImageElement> {
  return loadImage(URL.createObjectURL(file));
}
