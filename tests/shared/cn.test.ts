import { describe, expect, it } from "vitest";
import { cn } from "@/utils/cn";

describe("cn", () => {
  it("joins truthy class values", () => {
    expect(cn("a", "b", "c")).toBe("a b c");
  });

  it("drops falsy values (conditional classes)", () => {
    const showB: boolean = false;
    expect(cn("a", showB && "b", undefined, null, "c")).toBe("a c");
  });

  it("resolves conflicting Tailwind utilities, keeping the last one", () => {
    // tailwind-merge should collapse conflicting padding utilities to the last wins
    expect(cn("p-2", "p-4")).toBe("p-4");
  });

  it("does not merge unrelated utilities", () => {
    expect(cn("text-sm", "font-bold")).toBe("text-sm font-bold");
  });
});
