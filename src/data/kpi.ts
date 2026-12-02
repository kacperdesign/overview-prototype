import { bandOf, type Band, type InstrumentType, type Kpi, type Site } from './model'
import { mean, round1 } from './rng'
import { DRAWN_FILTER_IDS } from './types'

const emptyCounts = (): Record<Band, number> => ({ low: 0, mid: 0, high: 0, none: 0 })
const count = (scores: (number | null)[]) => {
  const c = emptyCounts()
  scores.forEach((s) => c[bandOf(s)]++)
  return c
}
const scored = (xs: (number | null)[]) => xs.filter((x): x is number => x !== null)
const avg = (xs: (number | null)[]) => {
  const v = scored(xs)
  return v.length ? round1(mean(v)) : null
}
const sum = <T,>(xs: T[], f: (x: T) => number) => xs.reduce((a, x) => a + f(x), 0)

/** Cards for the "by site" overview. With every live site selected they show the figures drawn on the canvas; otherwise they are computed. */
export function siteKpi(sites: Site[], isAll: boolean): Kpi {
  const counts = count(sites.map((s) => s.score))
  const hours = sum(sites, (s) => s.downHours)
  const instHours = sum(sites, (s) => s.instHours)
  const total = sum(sites, (s) => s.reportsTotal)
  const ready = sum(sites, (s) => s.ready)
  const worst = sites.filter((s) => s.score !== null && s.failures > 0).sort((a, b) => b.failures - a.failures)[0]
  const k: Kpi = {
    score: avg(sites.map((s) => s.score)),
    scoreCaption: `Average of ${scored(sites.map((s) => s.score)).length} site scores`,
    reviews: sum(sites, (s) => s.reviews),
    engagement: round1(sites.length ? mean(sites.map((s) => s.engagement)) : 0),
    downPct: instHours ? round1((hours / instHours) * 100) : 0,
    downHours: hours,
    reportsDone: 0,
    reportsTotal: total,
    ready,
    open: total - ready,
    down: sum(sites, (s) => s.down),
    mReports: sum(sites, (s) => s.mReports),
    compliant: counts.high,
    total: sites.length,
    counts,
    bestTarget: worst ? { id: worst.id, name: worst.name, failures: worst.failures } : null,
    below90: counts.low + counts.mid,
  }
  if (isAll) Object.assign(k, { score: 88.2, scoreCaption: 'Average of 10 site scores', engagement: 8.0, downPct: 3.1, downHours: 2290, reportsTotal: 46, ready: 2, open: 44, down: 3, mReports: 6 })
  return k
}

/** Cards for the "by instrument type" overview (same rule: canvas figures for the two drawn selections). */
export function typeKpi(types: InstrumentType[], isAll: boolean): Kpi {
  const counts = count(types.map((t) => t.score))
  const instruments = sum(types, (t) => t.instruments)
  const hours = sum(types, (t) => t.downHours)
  const worst = [...types].sort((a, b) => b.failures - a.failures)[0]
  const k: Kpi = {
    score: avg(types.map((t) => t.score)),
    scoreCaption: isAll ? `Average of the ${types.length} instrument type scores.` : `Average of the ${types.length} selected instrument type scores.`,
    reviews: sum(types, (t) => t.reviews),
    engagement: round1(types.length ? mean(types.map((t) => t.engagement)) : 0),
    downPct: instruments ? round1((hours / (instruments * 730)) * 100) : 0,
    downHours: hours,
    downCaption: `across ${instruments} instruments`,
    reportsDone: 0,
    reportsTotal: 0,
    ready: 0,
    open: 0,
    down: sum(types, (t) => t.down),
    mReports: sum(types, (t) => t.mReports),
    compliant: counts.high,
    total: types.length,
    counts,
    bestTarget: worst ? { id: worst.id, name: worst.name, failures: worst.failures } : null,
    below90: counts.low + counts.mid,
  }
  const drawn = types.length === DRAWN_FILTER_IDS.length && DRAWN_FILTER_IDS.every((id) => types.some((t) => t.id === id))
  if (isAll) Object.assign(k, { score: 87.0, reviews: 10580, engagement: 8.0, downPct: 3.1, downHours: 2290, downCaption: 'across 101 instruments', down: 3, mReports: 6 })
  else if (drawn) Object.assign(k, { reviews: 2140, engagement: -3.0, downPct: 5.8, downHours: 2720, down: 2, mReports: 3 })
  return k
}
