// @vitest-environment jsdom
import { act, cleanup, render, renderHook, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Welcome, WelcomeProvider, useWelcome } from "./Welcome";

const wrapper = ({ children }: { children: ReactNode }) => <WelcomeProvider>{children}</WelcomeProvider>;

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("Welcome entry", () => {
  it("starts open even for returning visitors on a section URL", () => {
    sessionStorage.setItem("chabi-portfolio-welcome-v3", "seen");
    window.history.replaceState(null, "", "/#top");
    const { result } = renderHook(() => useWelcome(), { wrapper });
    expect(result.current.open).toBe(true);
  });

  it("opens the portfolio on dismissal and allows welcome replay", () => {
    const { result } = renderHook(() => useWelcome(), { wrapper });
    act(() => result.current.close());
    expect(result.current.open).toBe(false);
    act(() => result.current.show());
    expect(result.current.open).toBe(true);
    expect(result.current.replay).toBe(true);
  });

  it("automatically dismisses in 2 seconds including the exit", () => {
    vi.useFakeTimers();
    const close = vi.fn();
    render(<Welcome open replay={false} onClose={close} />);
    expect(screen.getByRole("dialog")).not.toHaveClass("welcome-leaving");
    act(() => { vi.advanceTimersByTime(1799); });
    expect(screen.getByRole("dialog")).not.toHaveClass("welcome-leaving");
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.getByRole("dialog")).toHaveClass("welcome-leaving");
    expect(close).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(199); });
    expect(close).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1); });
    expect(close).toHaveBeenCalledOnce();
  });

  it("keeps dismissal when homepage consumers unmount and return", () => {
    function Home() {
      const welcome = useWelcome();
      return <button onClick={welcome.close}>{welcome.open ? "Welcome open" : "Portfolio open"}</button>;
    }
    const view = render(<WelcomeProvider><Home /></WelcomeProvider>);
    act(() => { screen.getByRole("button", { name: "Welcome open" }).click(); });
    view.rerender(<WelcomeProvider><div>Case study</div></WelcomeProvider>);
    view.rerender(<WelcomeProvider><Home /></WelcomeProvider>);
    expect(screen.getByRole("button", { name: "Portfolio open" })).toBeVisible();
  });

  it("does not introduce a welcome when entering from a case study", () => {
    const { result } = renderHook(() => useWelcome(), { wrapper: ({ children }) => <WelcomeProvider initialOpen={false}>{children}</WelcomeProvider> });
    expect(result.current.open).toBe(false);
  });

  it("keeps replay open until the visitor dismisses it", () => {
    vi.useFakeTimers();
    const close = vi.fn();
    render(<Welcome open replay onClose={close} />);
    act(() => { vi.advanceTimersByTime(3400); });
    expect(close).not.toHaveBeenCalled();
    act(() => { screen.getByRole("button", { name: "Enter portfolio" }).click(); });
    act(() => { vi.advanceTimersByTime(200); });
    expect(close).toHaveBeenCalledOnce();
  });
});