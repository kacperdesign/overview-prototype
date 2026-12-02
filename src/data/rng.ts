// Seeded random: the generated part of the dataset is the same on every start, so a demo never surprises.
export type Rng = () => number

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const int = (r: Rng, min: number, max: number) => Math.floor(r() * (max - min + 1)) + min
export const pick = <T,>(r: Rng, items: readonly T[]): T => items[Math.floor(r() * items.length)]

/** Random partition of `total` into `n` non-negative integers that sum to exactly `total`. */
export function split(total: number, n: number, r: Rng): number[] {
  if (n <= 0) return []
  const w = Array.from({ length: n }, () => r() + 0.15)
  const sum = w.reduce((a, b) => a + b, 0)
  const parts = w.map((x) => Math.floor((x / sum) * total))
  let rest = total - parts.reduce((a, b) => a + b, 0)
  const order = w.map((x, i) => [x, i] as const).sort((a, b) => b[0] - a[0])
  for (let k = 0; rest > 0; k = (k + 1) % n, rest--) parts[order[k][1]]++
  return parts
}

export const round1 = (n: number) => Math.round(n * 10) / 10
export const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length

/** Scores around `base` that average back to `base` (offsets cancel in pairs), so a parent's score equals the mean of its children. */
export function spreadAround(base: number | null, n: number, r: Rng): (number | null)[] {
  if (base === null) return Array.from({ length: n }, () => null)
  const max = Math.min(8, base, 100 - base)
  const out: number[] = []
  for (let i = 0; i + 1 < n; i += 2) {
    const d = round1(r() * max)
    out.push(round1(base + d), round1(base - d))
  }
  if (n % 2) out.push(base)
  return out.sort(() => r() - 0.5)
}
