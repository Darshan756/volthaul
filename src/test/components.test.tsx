import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { Header } from "../components/Header";
import { Hero } from "../components/hero/Hero";
import { BookingCard } from "../components/BookingCard";
import { HowItWorks } from "../components/sections/HowItWorks";
import { KpiTile } from "../components/ui/KpiTile";
import { StatusBadge } from "../components/ui/StatusBadge";
import { estimate } from "../data/fares";

describe("Header", () => {
  it("has a skip link, the main links, and Book a vehicle", () => {
    render(<Header />);
    expect(screen.getByText("Skip to content")).toHaveAttribute("href", "#main");
    for (const l of ["Vehicles", "How it works", "Our numbers", "Technology", "For business"]) expect(screen.getAllByText(l).length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: "Book a vehicle" })).toHaveAttribute("href", "#book");
  });
  it("the phone menu opens and closes, and says so to screen readers", () => {
    render(<Header />);
    const btn = screen.getByRole("button", { name: "Open menu" });
    expect(btn).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(btn);
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById("mobile-menu")).not.toBeNull();
  });
});

describe("Hero and booking", () => {
  it("one h1, the booking card, and four headline numbers from the same data as the dashboard", () => {
    const { container } = render(<Hero />);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(screen.getByRole("form", { name: "Get a fixed price" })).toBeInTheDocument();
    expect(container.querySelectorAll("dl dd")).toHaveLength(4);
    expect(screen.getByText("to assign a driver")).toBeInTheDocument();
  });
  it("without WebGL the flat city shows instead — hidden from screen readers", () => {
    const { container } = render(<Hero />);
    expect(container.querySelector("svg[aria-hidden='true']")).not.toBeNull();
  });
  it("the map shows the booking card's trip: change the vehicle or the drop and the map follows", () => {
    const { container } = render(<Hero />);
    const map = container.querySelector("div[aria-hidden='true'].shadow-raised") as HTMLElement;
    expect(map).toHaveTextContent("Three-wheeler");
    fireEvent.click(screen.getByRole("radio", { name: /Mini truck/ }));
    expect(map).toHaveTextContent("Mini truck");
    fireEvent.change(screen.getByLabelText("Drop"), { target: { value: "Whitefield" } });
    const e = estimate("Peenya", "Whitefield", "Mini truck")!;
    expect(map).toHaveTextContent(`${e.roadKm} km`);
    expect(map).toHaveTextContent(`₹${e.fare}`);
  });
  it("the fare follows the vehicle, is fixed, and the same pickup and drop is refused", () => {
    render(<BookingCard />);
    const three = estimate("Peenya", "Koramangala", "3W EV")!;
    expect(screen.getByText(`₹${three.fare}`)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: /2-wheeler/ }));
    const two = estimate("Peenya", "Koramangala", "2W EV")!;
    expect(two.fare).toBeLessThan(three.fare);
    expect(screen.getByText(`₹${two.fare}`)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Drop"), { target: { value: "Peenya" } });
    expect(screen.getByText("Choose a drop that's different from the pickup")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Book now/ })).toBeDisabled();
  });
  it("swap exchanges pickup and drop; Book now says plainly it's a demo", () => {
    render(<BookingCard />);
    fireEvent.click(screen.getByRole("button", { name: "Swap pickup and drop" }));
    expect(screen.getByLabelText("Pickup")).toHaveValue("Koramangala");
    fireEvent.click(screen.getByRole("button", { name: /Book now/ }));
    expect(screen.getByRole("status")).toHaveTextContent("nothing was booked");
  });
});

describe("How it works", () => {
  it("choosing a step shows that screen in the phone and marks the step", () => {
    render(<HowItWorks />);
    const step = screen.getByRole("button", { name: /Pickup with OTP/ });
    fireEvent.click(step);
    expect(step).toHaveAttribute("aria-pressed", "true");
    expect(within(screen.getByLabelText("The customer's app")).getByText("4 8 2 1")).toBeInTheDocument();
  });
});

describe("KPI tile and status", () => {
  it("a status is never colour alone: the word and an icon (hidden from screen readers — the word carries it)", () => {
    const { container } = render(<StatusBadge status="atRisk" />);
    expect(screen.getByText("At risk")).toBeInTheDocument();
    expect(container.querySelector("svg[aria-hidden='true']")).not.toBeNull();
  });
  it("the formula opens from ⓘ; for delivery time, going up is shown as bad", () => {
    render(<KpiTile label="Average delivery time" value="41 min" change={4.1} upIsGood={false} target="≤ 60 min" status="onTrack" formula="Average of (dropped − booked)." />);
    const tile = screen.getByRole("article");
    fireEvent.click(within(tile).getByRole("button", { name: "How average delivery time is worked out" }));
    expect(within(tile).getByText("Average of (dropped − booked).")).toBeInTheDocument();
    expect(within(tile).getByText("4.1%").parentElement).toHaveClass("text-offTrack");
  });
});

import { Footer } from "../components/Footer";
describe("Footer", () => {
  it("every link goes to a section on this page, and it says plainly the data is sample", () => {
    const { container } = render(<Footer />);
    const hrefs = [...container.querySelectorAll("a")].map((a) => a.getAttribute("href"));
    expect(hrefs.length).toBeGreaterThan(6);
    for (const h of hrefs) expect(h).toMatch(/^#(top|book|services|flow|numbers|technology|quote)$/);
    expect(screen.getByText(/every figure, price, driver and booking is sample data/)).toBeInTheDocument();
    for (const t of ["Vehicles", "Company", "Cities"]) expect(screen.getByRole("heading", { name: t })).toBeInTheDocument();
  });
});
