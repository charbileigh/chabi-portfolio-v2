// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ManualConsole } from "./ManualConsole";

afterEach(cleanup);

it("opens services directly, searches once per submit, preserves results after details and recovers from no matches", () => {
  const onQuery = vi.fn();
  const onOpen = vi.fn();
  render(<ManualConsole onQuery={onQuery} onOpen={onOpen} />);
  fireEvent.click(screen.getByRole("button", { name: "Find a service" }));
  expect(onOpen).toHaveBeenCalledWith("service_overview");
  const input = screen.getByLabelText("Search services");
  fireEvent.change(input, { target: { value: "svc demo 104" } });
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  expect(onQuery).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("status")).toHaveTextContent("1 service matching");
  fireEvent.click(screen.getByRole("button", { name: "Details for SVC-DEMO-104" }));
  expect(onOpen).toHaveBeenLastCalledWith("SVC-DEMO-104");
  fireEvent.click(screen.getByRole("button", { name: "Back to service overview" }));
  expect(screen.getByLabelText("Search services")).toHaveValue("svc demo 104");
  fireEvent.change(screen.getByLabelText("Search services"), { target: { value: "208" } });
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  expect(screen.getByText(/No service matches that search/)).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Clear search and filters" }));
  expect(screen.getByLabelText("Search services")).toHaveValue("");
  expect(screen.getByRole("status")).toHaveTextContent("40 services");
  expect(onQuery).toHaveBeenCalledTimes(2);
});