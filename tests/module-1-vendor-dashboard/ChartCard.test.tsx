import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ChartCard } from "@/components/charts/ChartCard";

describe("ChartCard", () => {
  it("renders the title, description, and children when data is present", () => {
    render(
      <ChartCard title="Monthly Purchase Value" description="Total per month">
        <div data-testid="chart-content">chart goes here</div>
      </ChartCard>,
    );

    expect(screen.getByText("Monthly Purchase Value")).toBeInTheDocument();
    expect(screen.getByText("Total per month")).toBeInTheDocument();
    expect(screen.getByTestId("chart-content")).toBeInTheDocument();
  });

  it("shows a loading skeleton and hides children while isLoading", () => {
    render(
      <ChartCard title="Monthly Purchase Value" isLoading>
        <div data-testid="chart-content">chart goes here</div>
      </ChartCard>,
    );

    expect(screen.getByText("Monthly Purchase Value")).toBeInTheDocument();
    expect(screen.queryByTestId("chart-content")).not.toBeInTheDocument();
  });

  it("shows an empty-state message and hides children when isEmpty", () => {
    render(
      <ChartCard title="Monthly Purchase Value" isEmpty>
        <div data-testid="chart-content">chart goes here</div>
      </ChartCard>,
    );

    expect(screen.getByText("No data for this period")).toBeInTheDocument();
    expect(screen.queryByTestId("chart-content")).not.toBeInTheDocument();
  });

  it("renders without a description when none is provided", () => {
    const { container } = render(
      <ChartCard title="Vendor Rating Distribution">
        <div>content</div>
      </ChartCard>,
    );
    expect(screen.getByText("Vendor Rating Distribution")).toBeInTheDocument();
    // No stray empty <p> for the optional description
    expect(container.querySelector("p")).not.toBeInTheDocument();
  });
});
