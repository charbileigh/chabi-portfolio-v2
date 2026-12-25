// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, act } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { AuditRead } from "@/lib/navigator/audit";
import { NavigatorLiveMonitoring } from "./NavigatorLiveMonitoring";
const mocks = vi.hoisted(() => ({ read: vi.fn(), changed: null as null | (() => void) }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => mocks.read }));
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
vi.mock("@/lib/navigator/operator.functions", () => ({ readOperatorLog: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { onAuthStateChange: (callback: () => void) => { mocks.changed = callback; return { data: { subscription: { unsubscribe: vi.fn() } } }; } } } }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });
it("shows no figures on a denied live read", async () => {
  mocks.read.mockResolvedValue({ ok: false, reason: "This account cannot read the audit log." });
  render(<NavigatorLiveMonitoring />);
  fireEvent.click(screen.getByRole("button", { name: "Refresh live activity" }));
  expect(await screen.findByText("This account cannot read the audit log.")).toBeVisible();
  expect(screen.queryByText("Average decision time")).toBeNull();
});
it("clears private figures and discards late replies after an account changes", async () => {
  let finish: ((value: AuditRead) => void) | undefined;
  mocks.read.mockImplementation(() => new Promise<AuditRead>(resolve => { finish = resolve; }));
  render(<NavigatorLiveMonitoring />);
  fireEvent.click(screen.getByRole("button", { name: "Refresh live activity" }));
  act(() => mocks.changed?.());
  await act(async () => finish?.({ ok: true, events: [] }));
  expect(screen.queryByText("Average decision time")).toBeNull();
});
