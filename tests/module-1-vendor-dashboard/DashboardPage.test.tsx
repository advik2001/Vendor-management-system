import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";

// Skip the simulated network delay so the integration test resolves quickly.
vi.mock("@/api/db", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/db")>();
  return {
    ...actual,
    networkDelay: () => Promise.resolve(),
  };
});

const { DashboardPage } = await import("@/pages/dashboard/DashboardPage");

function renderWithQueryClient(ui: ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  );
}

describe("DashboardPage", () => {
  it("renders the page heading", () => {
    renderWithQueryClient(<DashboardPage />);
    expect(screen.getByRole("heading", { name: "Vendor Dashboard" })).toBeInTheDocument();
  });

  it("shows loading skeletons before data resolves, then real KPI values", async () => {
    renderWithQueryClient(<DashboardPage />);

    // Label renders immediately; value is a skeleton until the mock fetch resolves.
    expect(screen.getByText("Total Vendors")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("56")).toBeInTheDocument();
    });
  });

  it("renders all 6 required KPI cards with correct labels", async () => {
    renderWithQueryClient(<DashboardPage />);

    await waitFor(() => expect(screen.getByText("56")).toBeInTheDocument());

    expect(screen.getByText("Total Vendors")).toBeInTheDocument();
    expect(screen.getByText("Active Vendors")).toBeInTheDocument();
    expect(screen.getByText("Blacklisted Vendors")).toBeInTheDocument();
    expect(screen.getByText("Pending Approvals")).toBeInTheDocument();
    expect(screen.getByText("Average Vendor Rating")).toBeInTheDocument();
    expect(screen.getByText("Active Purchase Orders")).toBeInTheDocument();
  });

  it("renders all 4 required charts", async () => {
    renderWithQueryClient(<DashboardPage />);

    expect(await screen.findByText("Vendor Performance Trend")).toBeInTheDocument();
    expect(screen.getByText("Category-wise Vendor Distribution")).toBeInTheDocument();
    expect(screen.getByText("Monthly Purchase Value")).toBeInTheDocument();
    expect(screen.getByText("Vendor Rating Distribution")).toBeInTheDocument();
  });
});
