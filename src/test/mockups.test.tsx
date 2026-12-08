import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MockupA } from "../mockups/MockupA";
import { MockupB } from "../mockups/MockupB";
import { MockupC } from "../mockups/MockupC";

// The three homepage mockups: each one has every section the header links to, the four asked-for KPIs, working filters,
// and exactly one h1 (rule 13).
const SECTIONS = ["services", "flow", "numbers", "technology", "quote"];
describe.each([["A", MockupA], ["B", MockupB], ["C", MockupC]] as const)("mockup %s", (_, Page) => {
  it("has every linked section, one h1, and the four asked-for KPIs", () => {
    const { container } = render(<Page />);
    for (const id of SECTIONS) expect(container.querySelector(`#${id}`), id).not.toBeNull();
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    const numbers = container.querySelector("#numbers") as HTMLElement;
    for (const k of ["Deliveries completed", "On-time delivery rate", "Average delivery time", "Fleet utilisation"])
      expect(within(numbers).getAllByText(k).length).toBeGreaterThan(0);
  });
  it("a filter changes what's shown and says so", () => {
    render(<Page />);
    fireEvent.click(screen.getAllByRole("button", { name: "Mumbai" })[0]);
    expect(screen.getByText(/Showing the last 30 days · Mumbai/)).toBeInTheDocument();
  });
});

describe("the quote form", () => {
  it("empty submit shows an error summary that links to each field", () => {
    render(<MockupA />);
    fireEvent.click(screen.getByRole("button", { name: "Get my quote" }));
    const summary = screen.getByRole("alert");
    expect(within(summary).getByText("There is a problem")).toBeInTheDocument();
    expect(within(summary).getByRole("link", { name: "Enter your name" })).toHaveAttribute("href", "#q-name");
    expect(screen.getByLabelText("Your name")).toHaveAttribute("aria-invalid", "true");
  });
});
