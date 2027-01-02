// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NavigatorDemo } from "./NavigatorDemo";
import { demoSessions, getServiceSummary, handleQuestion } from "@/lib/navigator/engine";

vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: ReactNode }) => <span>{children}</span> }));
vi.mock("./ColourMode", () => ({ ColourModeSwitch: () => null }));
const account = vi.hoisted(() => ({ current: { status: "signedOut", email: null, membership: null, ask: async () => null, readLog: async () => ({ ok: true, events: [] }), join: async () => {}, signOut: async () => {} } as Record<string, unknown> }));
vi.mock("./NavigatorAccount", () => ({ useNavigatorAccount: () => account.current, NavigatorAccountPanel: () => <p>account panel</p> }));

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("Guided AI demo", () => {
  it("uses the real request path for retrieval, follow-up, restricted access and failure, then offers audit inspection", async () => {
    const fetchMock = vi.fn(async (url: unknown, init: RequestInit) => {
      const body = JSON.parse(String(init.body));
      if (url === "/api/public/navigator-audit") return new Response(JSON.stringify({ events: [] }));
      const session = demoSessions.find(item => item.id === body.sessionId);
      if (!session) throw new Error("Missing simulated session");
      const outcome = body.previousReference ? getServiceSummary(body.previousReference, session, body.apiAvailable) : handleQuestion(body.question, session, { apiAvailable: body.apiAvailable });
      return new Response(JSON.stringify({ router: "model", model: "test-model", promptVersion: "test", proposal: null, validation: { ok: true, reason: null }, outcome, audit: { stored: true, reason: null }, answer: { source: "template", promptVersion: "test", draft: null, check: { ok: true, reason: null } } }));
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<NavigatorDemo />);
    fireEvent.click(screen.getByRole("button", { name: "Start guided AI demo" }));
    expect(screen.getByRole("radio", { name: "AI model proposes the tool call and selects the answer format" })).toBeChecked();
    expect(screen.getByRole("button", { name: "Next step" })).toBeDisabled();
    const states = ["Success", "Success", "Access denied / unavailable record", "Service lookup temporarily unavailable"];
    for (const state of states) {
      fireEvent.click(screen.getByRole("button", { name: "Run guided question" }));
      await waitFor(() => expect(screen.getByTestId("demo-state")).toHaveTextContent(state));
      await waitFor(() => expect(screen.getByRole("button", { name: "Next step" })).toBeEnabled());
      fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    }
    expect(screen.getByRole("link", { name: "Inspect stored audit log" })).toHaveAttribute("href", "#demo-audit");
    const asks = fetchMock.mock.calls.filter(([url]) => url === "/api/public/navigator").map(([, init]) => JSON.parse(String(init.body)));
    expect(asks).toHaveLength(4);
    expect(asks[1]).toMatchObject({ previousReference: "SVC-DEMO-104", question: "And which region is it in?" });
    expect(asks[2]).toMatchObject({ sessionId: "a-operator", question: "Show SVC-DEMO-208", apiAvailable: true });
    expect(asks[3]).toMatchObject({ apiAvailable: false });
    expect(screen.getByLabelText("Simulate a platform API timeout")).not.toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Finish guided demo" }));
    expect(screen.getByLabelText("Your question")).toHaveValue("");
    expect(screen.getByRole("button", { name: "Start guided AI demo" })).toBeVisible();
  });

  it("starts with a clean simulated operator scope and restores API availability when exiting", () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ events: [] }))));
    render(<NavigatorDemo />);
    fireEvent.click(screen.getByRole("radio", { name: "Operator · TENANT-DEMO-B" }));
    fireEvent.click(screen.getByLabelText("Simulate a platform API timeout"));
    fireEvent.click(screen.getByRole("button", { name: "Start guided AI demo" }));
    expect(screen.getByRole("radio", { name: /^Operator · TENANT-DEMO-A$/ })).toBeChecked();
    expect(screen.getByLabelText("Simulate a platform API timeout")).not.toBeChecked();
    expect(screen.queryByTestId("demo-state")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Exit guided demo" }));
    expect(screen.getByRole("button", { name: "Start guided AI demo" })).toBeVisible();
  });
});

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
    expect(JSON.parse(String(init.body))).toEqual({ question: "Is SVC-DEMO-104 up?", sessionId: "a-operator", apiAvailable: true, runId: expect.stringMatching(/^[0-9a-f-]{36}$/), requestId: "REQ-DEMO-001" });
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
    const asks = (fetchMock.mock.calls as unknown as [string, RequestInit][]).filter(([url]) => url === "/api/public/navigator");
    expect(JSON.parse(String(asks[1]?.[1].body))).toEqual({ question: "And which region is it in?", sessionId: "a-operator", apiAvailable: true, previousReference: "SVC-DEMO-104", runId: expect.any(String), requestId: "REQ-DEMO-002" });
    expect(screen.getByText("Is SVC-DEMO-104 up?")).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "New conversation" }));
    expect(screen.queryByText("Is SVC-DEMO-104 up?")).not.toBeInTheDocument();
    expect(screen.queryByText("Minimised audit event")).not.toBeInTheDocument();
  });

  it("requires a choice after two references, makes no lookup on a vague follow-up, and accepts an explicit selection", async () => {
    const clarify = { ...reply, outcome: { ...reply.outcome, state: "clarify", message: "Which service?", tool: null, apiCalls: 0, fields: null } };
    const fetchMock = vi.fn(async (_url: unknown, init: RequestInit) => {
      const body = JSON.parse(String(init.body));
      if (!body.question) return new Response(JSON.stringify({ events: [] }));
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
    const modelCalls = () => fetchMock.mock.calls.filter(([url, init]) => url === "/api/public/navigator" && JSON.parse(String(init.body)).router !== "rules");
    expect(modelCalls()).toHaveLength(0);
    await ask("I mean SVC-DEMO-104", "REQ-DEMO-003");
    expect(screen.getByTestId("demo-state")).toHaveTextContent("Success");
    await ask("And which region is it in?", "REQ-DEMO-004");
    const call = modelCalls().at(-1);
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

describe("Navigator demo stored audit log", () => {
  const event = { createdAt: "2026-12-24T10:00:00.000Z", demoRunId: "x", requestId: "REQ-DEMO-001", tenantId: "TENANT-DEMO-A", sessionId: "a-operator", router: "rules", tool: "get_service_summary", outcome: "success", policy: "allowed", apiCalls: 1, promptVersion: null, answer: null };
  it("records a rule-based request on the server without sending a browser-computed result, then reads the log as the chosen user", async () => {
    const fetchMock = vi.fn(async (url: unknown, init: RequestInit) => {
      const body = JSON.parse(String(init.body));
      if (url === "/api/public/navigator-audit") return body.sessionId === "a-helpdesk" ? new Response(JSON.stringify({ error: "This account cannot read the audit log." }), { status: 403 }) : new Response(JSON.stringify({ events: body.sessionId === "a-operator" ? [event] : [] }));
      return new Response(JSON.stringify({ router: "rules", outcome: {}, audit: { stored: true, reason: null } }));
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<NavigatorDemo />);
    fireEvent.change(screen.getByLabelText("Your question"), { target: { value: "What is the status of SVC-DEMO-104?" } });
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    await waitFor(() => expect(screen.getByTestId("audit-status")).toHaveTextContent("REQ-DEMO-001 was written to the stored audit log."));
    const record = JSON.parse(String(fetchMock.mock.calls.find(([url]) => url === "/api/public/navigator")?.[1].body));
    expect(record).toMatchObject({ router: "rules", sessionId: "a-operator", requestId: "REQ-DEMO-001" });
    expect(Object.keys(record).sort()).toEqual(["apiAvailable", "needsChoice", "question", "requestId", "router", "runId", "sessionId"]);
    await waitFor(() => expect(screen.getByRole("table")).toHaveTextContent("get_service_summary"));

    fireEvent.click(screen.getByRole("radio", { name: "Help-desk viewer · TENANT-DEMO-A (no service access)" }));
    await waitFor(() => expect(screen.getByTestId("audit-status")).toHaveTextContent("Access denied."));
    expect(screen.queryByRole("table")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: "Operator · TENANT-DEMO-B" }));
    await waitFor(() => expect(screen.getByTestId("audit-status")).toHaveTextContent("No stored entries for this tenant"));
    const reads = fetchMock.mock.calls.filter(([url]) => url === "/api/public/navigator-audit").map(([, init]) => JSON.parse(String(init.body)));
    expect(new Set(reads.map(read => read.runId)).size).toBe(1);
    expect(reads.at(-1)).toEqual({ runId: record.runId, sessionId: "b-operator" });
  });
});

describe("Navigator demo with a real account", () => {
  const outcome = { state: "denied", message: "Server says no.", tool: "get_service_summary", policy: "platform API returned no record within the session tenant", apiCalls: 1, fields: null, destination: null };
  afterEach(() => { account.current = { ...account.current, status: "signedOut", membership: null }; });

  it("cannot ask before signing in and choosing an organisation", () => {
    render(<NavigatorDemo />);
    fireEvent.click(screen.getByRole("radio", { name: "My own account (real sign-in)" }));
    expect(screen.getByTestId("demo-needs-account")).toBeVisible();
    expect(screen.getByRole("button", { name: "Ask" })).toBeDisabled();
    expect(screen.queryByRole("radio", { name: "Operator · TENANT-DEMO-B" })).not.toBeInTheDocument();
  });

  it("shows the server's answer, never a browser-computed one, and sends no tenant, role or user", async () => {
    const ask = vi.fn(async () => ({ router: "rules", outcome, audit: { stored: true, reason: null } }));
    const fetchMock = vi.fn(async () => new Response("{}"));
    vi.stubGlobal("fetch", fetchMock);
    account.current = { ...account.current, status: "member", email: "a@example.com", membership: { tenant: "TENANT-DEMO-B", role: "operator", code: "U-ABC123" }, ask, readLog: async () => ({ ok: true, events: [] }) };
    render(<NavigatorDemo />);
    fireEvent.click(screen.getByRole("radio", { name: "My own account (real sign-in)" }));
    fireEvent.change(screen.getByLabelText("Your question"), { target: { value: "What is the status of SVC-DEMO-208?" } });
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    await waitFor(() => expect(screen.getByTestId("demo-message")).toHaveTextContent("Server says no."));
    expect(screen.getByTestId("demo-message")).not.toHaveTextContent("Pending review");
    expect(ask).toHaveBeenCalledWith({ question: "What is the status of SVC-DEMO-208?", apiAvailable: true, router: "rules", needsChoice: false, requestId: "REQ-DEMO-001" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers nothing from the browser when the server does not reply", async () => {
    account.current = { ...account.current, status: "member", email: "a@example.com", membership: { tenant: "TENANT-DEMO-A", role: "operator", code: "U-ABC123" }, ask: async () => null };
    render(<NavigatorDemo />);
    fireEvent.click(screen.getByRole("radio", { name: "My own account (real sign-in)" }));
    fireEvent.change(screen.getByLabelText("Your question"), { target: { value: "What is the status of SVC-DEMO-104?" } });
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    await waitFor(() => expect(screen.getByTestId("demo-state")).toHaveTextContent("Temporary failure"));
    expect(screen.getByTestId("demo-message")).not.toHaveTextContent("Active");
  });
});

describe("Navigator demo lookup failure recovery", () => {
  const QUESTION = "What is the status of SVC-DEMO-104?";
  const stub = () => {
    const fetchMock = vi.fn(async (url: unknown, _init: RequestInit) => new Response(JSON.stringify(url === "/api/public/navigator-audit" ? { events: [] } : { router: "rules", outcome: {}, audit: { stored: true, reason: null } })));
    vi.stubGlobal("fetch", fetchMock);
    return () => fetchMock.mock.calls.filter(([url]) => url === "/api/public/navigator").map(([, init]) => JSON.parse(String(init.body)));
  };
  const fail = () => {
    fireEvent.click(screen.getByLabelText("Simulate a platform API timeout"));
    fireEvent.change(screen.getByLabelText("Your question"), { target: { value: QUESTION } });
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
  };

  it("keeps the question, retries it as a new request without retyping and shows the recovered answer", async () => {
    const asks = stub();
    render(<NavigatorDemo />);
    fail();
    expect(screen.getByTestId("demo-state")).toHaveTextContent("Service lookup temporarily unavailable");
    expect(screen.getByTestId("demo-message")).toHaveTextContent("Your original question has been saved for this conversation.");
    expect(screen.getByTestId("demo-recovery-note")).toHaveTextContent("switch it off to see a recovery");
    fireEvent.click(screen.getByLabelText("Simulate a platform API timeout"));
    fireEvent.change(screen.getByLabelText("Your question"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Retry lookup" }));
    expect(screen.getByTestId("demo-state")).toHaveTextContent("Success");
    expect(screen.getByTestId("demo-message")).toHaveTextContent("SVC-DEMO-104 is Active");
    expect(screen.getByText(/REQ-DEMO-002 · Retry 1 of REQ-DEMO-001/)).toBeVisible();
    expect(screen.queryByTestId("demo-recovery")).not.toBeInTheDocument();
    await waitFor(() => expect(asks()).toHaveLength(2));
    expect(asks()[0]).not.toHaveProperty("retryOf");
    expect(asks()[1]).toMatchObject({ question: QUESTION, requestId: "REQ-DEMO-002", retryOf: "REQ-DEMO-001", apiAvailable: true, sessionId: "a-operator", router: "rules" });
  });

  it("gives a copyable support summary with the request ID and failure reason, without the question", async () => {
    stub();
    const writeText = vi.fn(async () => {});
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    render(<NavigatorDemo />);
    fail();
    expect(screen.queryByTestId("demo-support-text")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Get support" }));
    const summary = screen.getByTestId("demo-support-text");
    expect(summary).toHaveTextContent("Request ID: REQ-DEMO-001");
    expect(summary).toHaveTextContent("Failure reason: Service lookup timed out");
    expect(summary).toHaveTextContent("Asked as: Operator · TENANT-DEMO-A");
    expect(summary).not.toHaveTextContent("SVC-DEMO-104");
    fireEvent.click(screen.getByRole("button", { name: "Copy summary" }));
    await waitFor(() => expect(screen.getByText("Copied to your clipboard.")).toBeVisible());
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Request ID: REQ-DEMO-001"));
  });

  it("sends each repeated failure as its own request and stops at the retry limit", async () => {
    const asks = stub();
    render(<NavigatorDemo />);
    fail();
    for (let retry = 1; retry <= 3; retry += 1) {
      fireEvent.click(screen.getByRole("button", { name: "Retry lookup" }));
      expect(screen.getByTestId("demo-state")).toHaveTextContent("Service lookup temporarily unavailable");
    }
    expect(screen.getByRole("button", { name: "Retry lookup" })).toBeDisabled();
    expect(screen.getByTestId("demo-recovery-note")).toHaveTextContent("Retry limit reached");
    fireEvent.click(screen.getByRole("button", { name: "Get support" }));
    expect(screen.getByTestId("demo-support-text")).toHaveTextContent("Request ID: REQ-DEMO-004");
    expect(screen.getByTestId("demo-support-text")).toHaveTextContent("Original request ID: REQ-DEMO-001");
    await waitFor(() => expect(asks()).toHaveLength(4));
    expect(asks().map(body => [body.requestId, body.retryOf])).toEqual([["REQ-DEMO-001", undefined], ["REQ-DEMO-002", "REQ-DEMO-001"], ["REQ-DEMO-003", "REQ-DEMO-001"], ["REQ-DEMO-004", "REQ-DEMO-001"]]);
  });

  it("drops the saved question when the user changes, so a restricted user is never offered the retry", () => {
    stub();
    render(<NavigatorDemo />);
    fail();
    expect(screen.getByRole("button", { name: "Retry lookup" })).toBeVisible();
    fireEvent.click(screen.getByRole("radio", { name: "Help-desk viewer · TENANT-DEMO-A (no service access)" }));
    expect(screen.queryByTestId("demo-recovery")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    expect(screen.getByTestId("demo-state")).toHaveTextContent("Access denied / unavailable record");
    expect(screen.queryByRole("button", { name: "Retry lookup" })).not.toBeInTheDocument();
  });

  it("shows the server's decision when a signed-in account retries and access is refused", async () => {
    const failure = { state: "failure", message: "We couldn’t retrieve the service details.", tool: "get_service_summary", policy: "platform API deadline exceeded", apiCalls: 1, fields: null, destination: null };
    const denied = { state: "denied", message: "Server says no.", tool: "get_service_summary", policy: "blocked before API: session lacks service:read", apiCalls: 0, fields: null, destination: null };
    const ask = vi.fn(async (input: { retryOf?: string }) => ({ router: "rules", outcome: input.retryOf ? denied : failure, audit: { stored: true, reason: null } }));
    account.current = { ...account.current, status: "member", email: "a@example.com", membership: { tenant: "TENANT-DEMO-A", role: "operator", code: "U-ABC123" }, ask, readLog: async () => ({ ok: true, events: [] }) };
    render(<NavigatorDemo />);
    fireEvent.click(screen.getByRole("radio", { name: "My own account (real sign-in)" }));
    fireEvent.change(screen.getByLabelText("Your question"), { target: { value: QUESTION } });
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    await waitFor(() => expect(screen.getByTestId("demo-state")).toHaveTextContent("Service lookup temporarily unavailable"));
    fireEvent.click(screen.getByRole("button", { name: "Retry lookup" }));
    await waitFor(() => expect(screen.getByTestId("demo-message")).toHaveTextContent("Server says no."));
    expect(ask).toHaveBeenLastCalledWith({ question: QUESTION, apiAvailable: true, router: "rules", needsChoice: false, requestId: "REQ-DEMO-002", retryOf: "REQ-DEMO-001" });
    expect(screen.queryByTestId("demo-recovery")).not.toBeInTheDocument();
    account.current = { ...account.current, status: "signedOut", membership: null };
  });
});
