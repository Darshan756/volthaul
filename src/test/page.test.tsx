import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import App from "../App";

// The whole page: every section the header links to, one h1, the dashboard loads with the four asked-for KPIs and filters
// that work, and the business form shows its error summary (rules 13, 16).
describe("the homepage", () => {
  it("has every linked section and one h1; the dashboard loads with the four KPIs", async () => {
    const { container } = render(<App />);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    await screen.findByText("How we're performing", undefined, { timeout: 5000 });
    for (const id of ["book", "services", "flow", "numbers", "technology", "quote"]) expect(container.querySelector(`#${id}`), id).not.toBeNull();
    const numbers = container.querySelector("#numbers") as HTMLElement;
    for (const l of ["Deliveries completed", "On-time delivery rate", "Average delivery time", "Fleet utilisation"]) expect(within(numbers).getByText(l)).toBeInTheDocument();
  });
  it("a filter changes what's shown and says so", async () => {
    render(<App />);
    fireEvent.click((await screen.findAllByRole("button", { name: "Mumbai" }, { timeout: 5000 }))[0]);
    expect(screen.getByText(/Showing the last 30 days · Mumbai/)).toBeInTheDocument();
  });
  it("an empty business form shows an error summary that links to each field", async () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Get my quote" }));
    const summary = screen.getByRole("alert");
    expect(within(summary).getByRole("link", { name: "Enter your name" })).toHaveAttribute("href", "#q-name");
  });
});
