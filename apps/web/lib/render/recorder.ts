export interface Recording {
  blob: Blob;
  extension: "mp4" | "webm";
}

const TYPES = ["video/mp4;codecs=avc1.42E01E", "video/mp4", "video/webm;codecs=vp9", "video/webm"];

export function canRecord(): boolean {
  return typeof MediaRecorder !== "undefined" && typeof HTMLCanvasElement.prototype.captureStream === "function";
}

/**
 * Enregistre le canvas pendant `duration` secondes en appelant `drawAt(t)` à chaque image.
 * Le rendu se fait en temps réel : l'onglet doit rester ouvert.
 */
export async function recordCanvas(
  canvas: HTMLCanvasElement,
  duration: number,
  drawAt: (t: number) => void,
  onProgress: (ratio: number) => void,
): Promise<Recording> {
  const mime = TYPES.find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 9e6 } : { videoBitsPerSecond: 9e6 });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  const stopped = new Promise<void>((resolve) => { recorder.onstop = () => resolve(); });

  recorder.start(250);
  const totalMs = duration * 1000;
  const startedAt = performance.now();
  await new Promise<void>((resolve) => {
    const step = (now: number) => {
      const elapsed = now - startedAt;
      drawAt(Math.min(elapsed / 1000, duration - 0.001));
      onProgress(Math.min(1, elapsed / totalMs));
      if (elapsed < totalMs + 300) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
  recorder.stop();
  await stopped;
  stream.getTracks().forEach((t) => t.stop());

  const type = recorder.mimeType || mime || "video/webm";
  return { blob: new Blob(chunks, { type }), extension: type.includes("mp4") ? "mp4" : "webm" };
}

export function slugFileName(base: string): string {
  const slug = base
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `revelo-${slug || "video"}`;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
