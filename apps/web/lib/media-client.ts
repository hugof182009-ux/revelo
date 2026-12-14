/**
 * Prépare une image avant envoi : réduite et recompressée dans le navigateur
 * pour limiter le stockage et le temps d'envoi sur un réseau mobile.
 */
export interface EncodedImage {
  blob: Blob;
  ext: "webp" | "jpg" | "png";
  type: "image/webp" | "image/jpeg" | "image/png";
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function encodeImage(img: HTMLImageElement, maxEdge: number, kind: "photo" | "logo"): Promise<EncodedImage> {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const ratio = Math.min(1, maxEdge / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w * ratio));
  canvas.height = Math.max(1, Math.round(h * ratio));
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);

  if (kind === "logo") {
    const png = await toBlob(canvas, "image/png");
    if (!png) throw new Error("Encodage impossible");
    return { blob: png, ext: "png", type: "image/png" };
  }
  // Certains Safari ne savent pas produire du WebP : ils renvoient du PNG, on passe alors en JPEG.
  const webp = await toBlob(canvas, "image/webp", 0.85);
  if (webp?.type === "image/webp") return { blob: webp, ext: "webp", type: "image/webp" };
  const jpg = await toBlob(canvas, "image/jpeg", 0.86);
  if (!jpg) throw new Error("Encodage impossible");
  return { blob: jpg, ext: "jpg", type: "image/jpeg" };
}
