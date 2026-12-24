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
    fireEvent.click(screen.getByText("Behind the answer"));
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
    fireEvent.click(screen.getByRole("radio", { name: "AI model proposes the tool call and selects the answer format" }));
    fireEvent.change(screen.getByLabelText("Your question"), { target: { value: "Is SVC-DEMO-104 up?" } });
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    await waitFor(() => expect(screen.getByTestId("demo-state")).toHaveTextContent("Success"));
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toEqual({ question: "Is SVC-DEMO-104 up?", sessionId: "a-operator", apiAvailable: true });
    fireEvent.click(screen.getByText("Behind the answer"));
    expect(screen.getByTestId("demo-proposal")).toHaveTextContent("get_service_summary");
    expect(screen.getByTestId("demo-validation")).toHaveTextContent("Accepted");
    expect(screen.getByTestId("demo-router")).toHaveTextContent("test-model");
    expect(screen.getByTestId("demo-answer-source")).toHaveTextContent("Model-selected answer format");
    expect(screen.getByTestId("demo-grounding")).toHaveTextContent("Passed");
  });

  it("keeps earlier turns, sends only the last successfully resolved service reference with a follow-up, and clears on a new conversation", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(reply), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<NavigatorDemo />);
    fireEvent.click(screen.getByRole("radio", { name: "AI model proposes the tool call and selects the answer format" }));
    const question = screen.getByLabelText("Your question");
    fireEvent.change(question, { target: { value: "Is SVC-DEMO-104 up?" } });
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    await waitFor(() => expect(screen.getByTestId("demo-state")).toHaveTextContent("Success"));
    fireEvent.click(screen.getByText("Behind the answer"));
    expect(screen.getByText("REQ-DEMO-001 · the latest reply")).toBeVisible();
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

  it("requires a choice after two references, makes no lookup on a vague follow-up, and accepts an explicit selection", async () => {
    const clarify = { ...reply, outcome: { ...reply.outcome, state: "clarify", message: "Which service?", tool: null, apiCalls: 0, fields: null } };
    const fetchMock = vi.fn(async (_url: unknown, init: RequestInit) => {
      const body = JSON.parse(String(init.body));
      return new Response(JSON.stringify(body.question.includes("Compare") ? clarify : reply));
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<NavigatorDemo />);
    fireEvent.click(screen.getByRole("radio", { name: "AI model proposes the tool call and selects the answer format" }));
    const input = screen.getByLabelText("Your question");
    const ask = async (text: string, id: string) => {
      fireEvent.change(input, { target: { value: text } });
      fireEvent.click(screen.getByRole("button", { name: "Ask" }));
      await waitFor(() => expect(screen.getByText(`${id} · the latest reply`)).toBeInTheDocument());
    };
    await ask("Compare SVC-DEMO-104 and SVC-DEMO-131 for me.", "REQ-DEMO-001");
    await ask("And which region is it in?", "REQ-DEMO-002");
    expect(screen.getByTestId("demo-state")).toHaveTextContent("Clarification required");
    expect(fetchMock.mock.calls.length).toBeLessThanOrEqual(1);
    await ask("I mean SVC-DEMO-104", "REQ-DEMO-003");
    expect(screen.getByTestId("demo-state")).toHaveTextContent("Success");
    await ask("And which region is it in?", "REQ-DEMO-004");
    const call = fetchMock.mock.calls[fetchMock.mock.calls.length - 1];
    expect(JSON.parse(String(call?.[1].body)).previousReference).toBe("SVC-DEMO-104");
    fireEvent.click(screen.getByRole("button", { name: "New conversation" }));
    expect(input).toHaveValue("");
  });

  it.each(["Rule-based router (no AI model)", "Help-desk viewer · TENANT-DEMO-A (no service access)", "Operator · TENANT-DEMO-B"])("clears resolved routing memory when changing to %s", async label => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(reply))));
    render(<NavigatorDemo />);
    fireEvent.click(screen.getByRole("radio", { name: "AI model proposes the tool call and selects the answer format" }));
    const input = screen.getByLabelText("Your question");
    fireEvent.change(input, { target: { value: "Show SVC-DEMO-104" } });
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    await waitFor(() => expect(screen.getByTestId("demo-state")).toHaveTextContent("Success"));
    fireEvent.click(screen.getByRole("radio", { name: label }));
    expect(screen.queryByTestId("demo-state")).not.toBeInTheDocument();
    if (label !== "Rule-based router (no AI model)") fireEvent.click(screen.getByRole("radio", { name: "Rule-based router (no AI model)" }));
    fireEvent.change(input, { target: { value: "Which region?" } });
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    expect(screen.getByTestId("demo-state")).toHaveTextContent("Clarification required");
  });

  it("drops a late model reply after the signed-in user changes", async () => {
    let release: (value: Response) => void = () => {};
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>(resolve => { release = resolve; })));
    render(<NavigatorDemo />);
    fireEvent.click(screen.getByRole("radio", { name: "AI model proposes the tool call and selects the answer format" }));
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
    fireEvent.click(screen.getByRole("radio", { name: "AI model proposes the tool call and selects the answer format" }));
    fireEvent.change(screen.getByLabelText("Your question"), { target: { value: "What is the status of SVC-DEMO-104?" } });
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    await waitFor(() => expect(screen.getByTestId("demo-state")).toHaveTextContent("Success"));
    expect(screen.getByTestId("demo-router")).toHaveTextContent("Rule-based fallback");
  });
});
