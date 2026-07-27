import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Without `test.globals: true`, @testing-library/react's own auto-cleanup
// (which relies on a global `afterEach`) never registers, so the DOM from one
// test leaks into the next within the same file. Register it explicitly here.
afterEach(() => {
  cleanup();
});

// jsdom doesn't implement ResizeObserver, but Recharts' <ResponsiveContainer>
// requires one to exist (it constructs one unconditionally) — polyfill with a
// no-op so chart components can mount in tests without a real layout engine.
if (typeof globalThis.ResizeObserver === "undefined") {
  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;
}
