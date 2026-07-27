import { describe, expect, it } from "vitest";
import {
  createSeededRandom,
  pick,
  pickMultiple,
  randomFloat,
  randomInt,
} from "@/api/fixtures/seededRandom";

describe("createSeededRandom", () => {
  it("is deterministic: the same seed always produces the same sequence", () => {
    const rngA = createSeededRandom(42);
    const rngB = createSeededRandom(42);

    const sequenceA = Array.from({ length: 10 }, () => rngA());
    const sequenceB = Array.from({ length: 10 }, () => rngB());

    expect(sequenceA).toEqual(sequenceB);
  });

  it("produces different sequences for different seeds", () => {
    const rngA = createSeededRandom(1);
    const rngB = createSeededRandom(2);

    expect(rngA()).not.toBe(rngB());
  });

  it("always returns a value in [0, 1)", () => {
    const rng = createSeededRandom(20260101);
    for (let i = 0; i < 500; i++) {
      const value = rng();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe("pick", () => {
  it("always returns an item from the given array", () => {
    const rng = createSeededRandom(7);
    const items = ["a", "b", "c", "d"];
    for (let i = 0; i < 50; i++) {
      expect(items).toContain(pick(rng, items));
    }
  });
});

describe("pickMultiple", () => {
  it("returns exactly `count` unique items drawn from the source array", () => {
    const rng = createSeededRandom(7);
    const items = ["a", "b", "c", "d", "e"];
    const result = pickMultiple(rng, items, 3);

    expect(result).toHaveLength(3);
    expect(new Set(result).size).toBe(3);
    for (const item of result) expect(items).toContain(item);
  });

  it("does not mutate the source array", () => {
    const rng = createSeededRandom(7);
    const items = ["a", "b", "c"];
    const original = [...items];
    pickMultiple(rng, items, 2);
    expect(items).toEqual(original);
  });
});

describe("randomInt", () => {
  it("always returns an integer within the inclusive bounds", () => {
    const rng = createSeededRandom(99);
    for (let i = 0; i < 200; i++) {
      const value = randomInt(rng, 5, 10);
      expect(Number.isInteger(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(5);
      expect(value).toBeLessThanOrEqual(10);
    }
  });
});

describe("randomFloat", () => {
  it("returns a value within bounds, rounded to the requested decimals", () => {
    const rng = createSeededRandom(123);
    for (let i = 0; i < 200; i++) {
      const value = randomFloat(rng, 1, 5, 1);
      expect(value).toBeGreaterThanOrEqual(1);
      expect(value).toBeLessThanOrEqual(5);
      // rounded to 1 decimal place means *10 is (approximately) a whole number
      expect(Math.round(value * 10) / 10).toBe(value);
    }
  });
});
