// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useWelcome } from "./Welcome";

afterEach(cleanup);

describe("Welcome entry", () => {
  it("starts open even for returning visitors on a section URL", () => {
    sessionStorage.setItem("chabi-portfolio-welcome-v3", "seen");
    window.history.replaceState(null, "", "/#top");
    const { result } = renderHook(() => useWelcome());
    expect(result.current.open).toBe(true);
  });

  it("opens the portfolio on dismissal and allows welcome replay", () => {
    const { result } = renderHook(() => useWelcome());
    act(() => result.current.close());
    expect(result.current.open).toBe(false);
    act(() => result.current.show());
    expect(result.current.open).toBe(true);
    expect(result.current.replay).toBe(true);
  });
});