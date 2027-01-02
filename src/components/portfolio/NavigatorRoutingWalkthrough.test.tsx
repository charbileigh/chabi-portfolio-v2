// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { correctedWalkthrough } from "@/content/navigator-walkthrough";
import { NavigatorRoutingWalkthrough } from "./NavigatorRoutingWalkthrough";

afterEach(cleanup);

describe("Navigator before-and-after walkthrough", () => {
  it("routes EV-02 then EV-01 to the approved screen and preserves a genuine follow-up", () => {
    const [lookup, screenResult, followUp] = correctedWalkthrough();
    expect(lookup?.fields?.["serviceId"]).toBe("SVC-DEMO-104");
    expect(screenResult?.destination?.routeKey).toBe("service_overview");
    expect(screenResult?.fields).toBeNull();
    expect(screenResult?.apiCalls).toBe(0);
    expect(followUp?.fields?.["region"]).toBe("Demo region north");
    expect(followUp?.apiCalls).toBe(1);
  });

  it("lets a reader compare the mistake, advance, go back and restart", () => {
    render(<NavigatorRoutingWalkthrough />);
    const next = screen.getByRole("button", { name: "Next step" });
    const previous = screen.getByRole("button", { name: "Previous step" });
    expect(previous).toBeDisabled();
    expect(screen.getByTestId("walkthrough-after")).toHaveTextContent("SVC-DEMO-104 is Active");
    fireEvent.click(next);
    expect(screen.getByTestId("walkthrough-before")).toHaveTextContent("SVC-DEMO-104 is Active");
    expect(screen.getByTestId("walkthrough-after")).toHaveTextContent("Open “Service overview” in the platform.");
    expect(within(screen.getByRole("article", { name: "After the fix" })).getByText("Service lookups: 0")).toBeVisible();
    fireEvent.click(next);
    expect(screen.getByTestId("walkthrough-after")).toHaveTextContent("Demo region north");
    fireEvent.click(next);
    expect(screen.getByTestId("walkthrough-before")).toHaveTextContent("Which would you like?");
    expect(screen.getByTestId("walkthrough-after")).toHaveTextContent("Open “Service overview”");
    fireEvent.click(next);
    expect(next).not.toBeDisabled();
    expect(within(screen.getByRole("article", { name: "Before the fix" })).getByText("Service lookups: 1")).toBeVisible();
    expect(screen.getByTestId("walkthrough-after")).toHaveTextContent("You’re welcome—glad I could help!");
    expect(within(screen.getByRole("article", { name: "After the fix" })).getByText("Service lookups: 0")).toBeVisible();
    fireEvent.click(next);
    expect(screen.getByTestId("walkthrough-after")).toHaveTextContent("complete service reference");
    fireEvent.click(next);
    expect(screen.getByTestId("walkthrough-after")).toHaveTextContent("Choose one service reference");
    fireEvent.click(next);
    expect(screen.getByTestId("walkthrough-after")).toHaveTextContent("SVC-DEMO-131");
    expect(next).toBeDisabled();
    for (let step = 0; step < 6; step += 1) fireEvent.click(previous);
    expect(screen.getByTestId("walkthrough-after")).toHaveTextContent("Open “Service overview”");
    fireEvent.click(screen.getByRole("button", { name: "Restart walkthrough" }));
    expect(previous).toBeDisabled();
    expect(screen.getByText("Step 1 of 8 · EV-02")).toBeVisible();
  });
});