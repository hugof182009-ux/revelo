import { describe, expect, it, vi } from "vitest";
import { classifyStripeError } from "./errors";

describe("classifyStripeError", () => {
  it("signale une configuration qui ne correspond pas au compte Stripe", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(classifyStripeError("checkout", { type: "StripeInvalidRequestError", code: "resource_missing", param: "line_items[0][price]" })).toBe("indisponible");
    expect(classifyStripeError("checkout", { type: "StripeAuthenticationError" })).toBe("indisponible");
  });
  it("traite le reste comme une erreur passagère, même sans détail", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(classifyStripeError("checkout", { type: "StripeConnectionError" })).toBe("erreur");
    expect(classifyStripeError("portail", undefined)).toBe("erreur");
  });
});
