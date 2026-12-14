import { describe, expect, it } from "vitest";
import { parseAuthFragment } from "./fragment";

describe("parseAuthFragment", () => {
  it("lit les jetons de session", () => {
    expect(parseAuthFragment("#access_token=aaa&expires_in=3600&refresh_token=bbb&token_type=bearer&type=magiclink"))
      .toEqual({ kind: "session", accessToken: "aaa", refreshToken: "bbb" });
  });
  it("signale un lien expiré", () => {
    expect(parseAuthFragment("#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid"))
      .toEqual({ kind: "error", code: "otp_expired" });
  });
  it("ne trouve rien dans un fragment vide ou incomplet", () => {
    expect(parseAuthFragment("")).toEqual({ kind: "none" });
    expect(parseAuthFragment("#access_token=aaa")).toEqual({ kind: "none" });
  });
});
