// Deterministic PRNG (mulberry32) so fixture data — and therefore dashboard
// aggregates/charts — stays stable across reloads instead of reshuffling every render.
export function createSeededRandom(seed: number) {
  let a = seed;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick<T>(rng: () => number, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)];
}

export function pickMultiple<T>(
  rng: () => number,
  items: readonly T[],
  count: number,
): T[] {
  const shuffled = [...items].sort(() => rng() - 0.5);
  return shuffled.slice(0, count);
}

export function randomInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function randomFloat(
  rng: () => number,
  min: number,
  max: number,
  decimals = 1,
): number {
  const value = rng() * (max - min) + min;
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}
