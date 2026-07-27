import { fireEvent, render, screen } from "@testing-library/react";
import { Star } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { KpiCard } from "@/components/common/KpiCard";

describe("KpiCard", () => {
  it("renders the label and value", () => {
    render(<KpiCard label="Total Vendors" value="56" icon={Star} />);
    expect(screen.getByText("Total Vendors")).toBeInTheDocument();
    expect(screen.getByText("56")).toBeInTheDocument();
  });

  it("shows a loading skeleton instead of the value while isLoading", () => {
    render(<KpiCard label="Total Vendors" value="56" icon={Star} isLoading />);
    expect(screen.getByText("Total Vendors")).toBeInTheDocument();
    expect(screen.queryByText("56")).not.toBeInTheDocument();
  });

  it("is not interactive when no onClick is provided", () => {
    render(<KpiCard label="Total Vendors" value="56" icon={Star} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("fires onClick when clicked, and exposes a button role for accessibility", () => {
    const onClick = vi.fn();
    render(<KpiCard label="Pending Approvals" value="9" icon={Star} onClick={onClick} />);

    const button = screen.getByRole("button");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("fires onClick on Enter and Space for keyboard users", () => {
    const onClick = vi.fn();
    render(<KpiCard label="Pending Approvals" value="9" icon={Star} onClick={onClick} />);

    const button = screen.getByRole("button");
    fireEvent.keyDown(button, { key: "Enter" });
    fireEvent.keyDown(button, { key: " " });
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("does not fire onClick for unrelated keys", () => {
    const onClick = vi.fn();
    render(<KpiCard label="Pending Approvals" value="9" icon={Star} onClick={onClick} />);

    const button = screen.getByRole("button");
    fireEvent.keyDown(button, { key: "Tab" });
    expect(onClick).not.toHaveBeenCalled();
  });
});
