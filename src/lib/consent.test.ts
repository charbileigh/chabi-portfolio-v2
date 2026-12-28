import { beforeEach, describe, expect, it, vi } from "vitest";
import { canTrack, needsAnswer, onConsentChange, readChoice, saveChoices } from "./consent";

describe("visitor cookie choices", () => {
  beforeEach(() => {
    localStorage.clear();
    Object.assign(window, { consentAskEverywhere: true, gtag: vi.fn() });
    Object.defineProperty(navigator, "globalPrivacyControl", { value: false, configurable: true });
  });
  it("keeps optional analytics off until a choice", async () => {
    expect(await canTrack("analytics")).toBe(false);
    expect(await needsAnswer(["analytics"])).toBe(true);
  });
  it("accept enables analytics and emits the granted signal", async () => {
    saveChoices({ analytics: "granted" });
    expect(await canTrack("analytics")).toBe(true);
    expect(await needsAnswer(["analytics"])).toBe(false);
    expect((window as unknown as { gtag: unknown }).gtag).toHaveBeenCalledWith("consent", "update", { analytics_storage: "granted" });
  });
  it("deny disables analytics and preserves the decision", async () => {
    saveChoices({ analytics: "denied" });
    expect(readChoice("analytics")).toBe("denied");
    expect(await canTrack("analytics")).toBe(false);
    expect(await needsAnswer(["analytics"])).toBe(false);
  });
  it("changing an acceptance to denial notifies subscribers", async () => {
    saveChoices({ analytics: "granted" });
    const listener = vi.fn();
    const stop = onConsentChange(listener);
    saveChoices({ analytics: "denied" });
    expect(listener).toHaveBeenCalledOnce();
    expect(await canTrack("analytics")).toBe(false);
    stop();
  });
  it("honours browser privacy signals over a saved acceptance", async () => {
    saveChoices({ analytics: "granted" });
    Object.defineProperty(navigator, "globalPrivacyControl", { value: true, configurable: true });
    expect(await canTrack("analytics")).toBe(false);
    expect(await needsAnswer(["analytics"])).toBe(false);
  });
  it("an expired refusal asks again but never grants tracking", async () => {
    localStorage.setItem("cookie_consent_analytics", JSON.stringify({ choice: "denied", at: Date.now() - 184 * 86400000 }));
    expect(await needsAnswer(["analytics"])).toBe(true);
    expect(await canTrack("analytics")).toBe(false);
  });
});