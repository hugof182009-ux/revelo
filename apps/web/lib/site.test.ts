import { describe, expect, it } from "vitest";
import { originFromHeaders, resolveSiteUrl } from "./site";

describe("resolveSiteUrl", () => {
  it("prend l'adresse configurée, sans barre finale", () => {
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://revelo-5u9u.netlify.app/" })).toBe("https://revelo-5u9u.netlify.app");
  });
  it("prend l'adresse fournie par Netlify si la variable du site manque", () => {
    expect(resolveSiteUrl({ URL: "https://revelo-5u9u.netlify.app" })).toBe("https://revelo-5u9u.netlify.app");
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "", URL: "https://revelo-5u9u.netlify.app" })).toBe("https://revelo-5u9u.netlify.app");
  });
  it("ignore l'adresse factice et les valeurs mal formées", () => {
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://revelo.example", URL: "https://revelo-5u9u.netlify.app" })).toBe("https://revelo-5u9u.netlify.app");
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "revelo-5u9u.netlify.app" })).toBe("https://revelo.example");
  });
});

describe("originFromHeaders", () => {
  const h = (o: Record<string, string>) => (n: string) => o[n] ?? null;
  it("reconstruit l'adresse visitée", () => {
    expect(originFromHeaders(h({ "x-forwarded-host": "revelo-5u9u.netlify.app", "x-forwarded-proto": "https" }))).toBe("https://revelo-5u9u.netlify.app");
    expect(originFromHeaders(h({ host: "localhost:3100", "x-forwarded-proto": "http" }))).toBe("http://localhost:3100");
  });
  it("refuse un hôte piégé", () => {
    expect(originFromHeaders(h({ host: "evil.example/../x" }))).toBeNull();
    expect(originFromHeaders(h({}))).toBeNull();
  });
});
