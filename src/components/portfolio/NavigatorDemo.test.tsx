// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NavigatorDemo } from "./NavigatorDemo";

vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: ReactNode }) => <span>{children}</span> }));
vi.mock("./ColourMode", () => ({ ColourModeSwitch: () => null }));

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("Navigator demo session changes", () => {
  it.each([
    "Help-desk viewer · TENANT-DEMO-A (no service access)",
    "Operator · TENANT-DEMO-B",
  ])("clears the previous result and audit when switching to %s", label => {
    render(<NavigatorDemo />);
    const question = screen.getByLabelText("Your question");
    fireEvent.change(question, { target: { value: "What is the status of SVC-DEMO-104?" } });
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    expect(screen.getByTestId("demo-state")).toHaveTextContent("Success");
    expect(screen.getByTestId("demo-message")).toHaveTextContent("SVC-DEMO-104 is Active");
    expect(screen.getByText("Minimised audit event")).toBeVisible();

    fireEvent.click(screen.getByRole("radio", { name: label }));
    expect(screen.queryByTestId("demo-state")).not.toBeInTheDocument();
    expect(screen.queryByTestId("demo-message")).not.toBeInTheDocument();
    expect(screen.queryByText("serviceId", { exact: true })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Behind the answer" })).not.toBeInTheDocument();
    expect(screen.queryByText("Minimised audit event")).not.toBeInTheDocument();
    expect(question).toHaveValue("What is the status of SVC-DEMO-104?");

    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    expect(screen.getByTestId("demo-state")).toHaveTextContent("Access denied / unavailable record");
    expect(screen.getByTestId("demo-message")).not.toHaveTextContent("Active");
    expect(screen.queryByText("serviceId", { exact: true })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: "Operator · TENANT-DEMO-A" }));
    expect(screen.queryByTestId("demo-state")).not.toBeInTheDocument();
    expect(screen.queryByText("Minimised audit event")).not.toBeInTheDocument();
  });
});

describe("Navigator demo model router", () => {
  const reply = { router: "model", model: "test-model", promptVersion: "router-test", proposal: '{"action":"get_service_summary","route_key":"","service_id":"SVC-DEMO-104"}', validation: { ok: true, reason: null }, outcome: { state: "success", message: "SVC-DEMO-104 is Active in Demo region north.", tool: "get_service_summary", policy: "allowed", apiCalls: 1, fields: { serviceId: "SVC-DEMO-104" }, destination: null }, answer: { source: "model", promptVersion: "answer-test", draft: "SVC-DEMO-104 is Active in Demo region north.", check: { ok: true, reason: null } } };

  it("sends only the question, session id and timeout flag, then shows the proposal and its validation", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(reply), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<NavigatorDemo />);
    fireEvent.click(screen.getByRole("radio", { name: "AI model proposes the tool call and words the answer" }));
    fireEvent.change(screen.getByLabelText("Your question"), { target: { value: "Is SVC-DEMO-104 up?" } });
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    await waitFor(() => expect(screen.getByTestId("demo-state")).toHaveTextContent("Success"));
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toEqual({ question: "Is SVC-DEMO-104 up?", sessionId: "a-operator", apiAvailable: true });
    expect(screen.getByTestId("demo-proposal")).toHaveTextContent("get_service_summary");
    expect(screen.getByTestId("demo-validation")).toHaveTextContent("Accepted");
    expect(screen.getByTestId("demo-router")).toHaveTextContent("test-model");
    expect(screen.getByTestId("demo-answer-source")).toHaveTextContent("Written by the AI model");
    expect(screen.getByTestId("demo-grounding")).toHaveTextContent("Passed");
  });

  it("keeps earlier turns, sends only the last typed service reference with a follow-up, and clears on a new conversation", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(reply), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<NavigatorDemo />);
    fireEvent.click(screen.getByRole("radio", { name: "AI model proposes the tool call and words the answer" }));
    const question = screen.getByLabelText("Your question");
    fireEvent.change(question, { target: { value: "Is SVC-DEMO-104 up?" } });
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    await waitFor(() => expect(screen.getByText("REQ-DEMO-001 · the latest reply")).toBeVisible());
    fireEvent.change(question, { target: { value: "And which region is it in?" } });
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    await waitFor(() => expect(screen.getByText("REQ-DEMO-002 · the latest reply")).toBeVisible());
    const [, init] = fetchMock.mock.calls[1] as unknown as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toEqual({ question: "And which region is it in?", sessionId: "a-operator", apiAvailable: true, previousReference: "SVC-DEMO-104" });
    expect(screen.getByText("Is SVC-DEMO-104 up?")).toBeVisible();
    expect(screen.getByText(/2 events, kept in this tab only/)).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "New conversation" }));
    expect(screen.queryByText("Is SVC-DEMO-104 up?")).not.toBeInTheDocument();
    expect(screen.queryByText("Audit trail for this conversation")).not.toBeInTheDocument();
  });

  it("drops a late model reply after the signed-in user changes", async () => {
    let release: (value: Response) => void = () => {};
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>(resolve => { release = resolve; })));
    render(<NavigatorDemo />);
    fireEvent.click(screen.getByRole("radio", { name: "AI model proposes the tool call and words the answer" }));
    fireEvent.change(screen.getByLabelText("Your question"), { target: { value: "Is SVC-DEMO-104 up?" } });
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    expect(screen.getByText("Asking the AI model…")).toBeVisible();
    fireEvent.click(screen.getByRole("radio", { name: "Operator · TENANT-DEMO-B" }));
    release(new Response(JSON.stringify(reply), { status: 200 }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Ask" })).toBeEnabled());
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(screen.queryByTestId("demo-state")).not.toBeInTheDocument();
    expect(screen.queryByText("Minimised audit event")).not.toBeInTheDocument();
  });

  it("falls back to the rule-based router when the model request fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
    render(<NavigatorDemo />);
    fireEvent.click(screen.getByRole("radio", { name: "AI model proposes the tool call and words the answer" }));
    fireEvent.change(screen.getByLabelText("Your question"), { target: { value: "What is the status of SVC-DEMO-104?" } });
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    await waitFor(() => expect(screen.getByTestId("demo-state")).toHaveTextContent("Success"));
    expect(screen.getByTestId("demo-router")).toHaveTextContent("Rule-based fallback");
  });
});
