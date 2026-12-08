import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { Header } from "../components/Header";
import { Hero } from "../components/hero/Hero";
import { KpiTile } from "../components/ui/KpiTile";
import { StatusBadge } from "../components/ui/StatusBadge";
import { BRAND } from "../brand";

describe("Header", () => {
  it("has a skip link, the main links, and Get a quote", () => {
    render(<Header />);
    expect(screen.getByText("Skip to content")).toHaveAttribute("href", "#main");
    expect(screen.getAllByRole("link", { name: "Our numbers" })[0]).toHaveAttribute("href", "#numbers");
    expect(screen.getAllByRole("link", { name: "Get a quote" })[0]).toHaveAttribute("href", "#quote");
  });
  it("the phone menu opens and closes, and says so to screen readers", () => {
    render(<Header />);
    const button = screen.getByRole("button", { name: "Open menu" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(button);
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById("mobile-menu")).toBeInTheDocument();
  });
});

describe("Hero", () => {
  it("the headline, both actions and the four headline numbers", () => {
    render(<Hero />);
    expect(screen.getByRole("heading", { level: 1, name: BRAND.tagline })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Get a quote" })).toHaveAttribute("href", "#quote");
    expect(screen.getByRole("link", { name: "See our numbers" })).toHaveAttribute("href", "#numbers");
    for (const label of ["cities live", "deliveries a day", "on time", "of the fleet electric"]) expect(screen.getByText(label)).toBeInTheDocument();
    expect(screen.getByText(/sample data/i)).toBeInTheDocument();
  });
  it("without WebGL the flat city shows instead — and it's hidden from screen readers", () => {
    const { container } = render(<Hero />);
    const svg = container.querySelector("svg[aria-hidden='true']");
    expect(svg).not.toBeNull();
  });
});

describe("KPI tile and status", () => {
  it("a status is never colour alone: the word and an icon (hidden from screen readers — the word carries it)", () => {
    const { container } = render(<StatusBadge status="atRisk" />);
    expect(screen.getByText("At risk")).toBeInTheDocument();
    expect(container.querySelector("svg[aria-hidden='true']")).not.toBeNull();
  });
  it("the formula opens from ⓘ; for delivery time, going up is shown as bad", () => {
    render(<KpiTile label="Average delivery time" value="38 min" change={4.1} upIsGood={false} target="≤ 35 min" status="atRisk"
      formula="Mean of (delivered time − picked-up time)." />);
    const tile = screen.getByRole("article");
    expect(within(tile).queryByText(/Mean of/)).toBeNull();
    fireEvent.click(within(tile).getByRole("button", { name: /how average delivery time is worked out/i }));
    expect(within(tile).getByText(/Mean of/)).toBeInTheDocument();
    expect(within(tile).getByText("4.1%").parentElement).toHaveClass("text-offTrack");   // red: slower is worse
  });
});
