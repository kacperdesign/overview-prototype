import type { InstrumentStatus, InstrumentType, TypeFailureRow, TypeInstrument, TypeSite } from './model'
import { fmtDate } from './sites'
import { int, mulberry32, pick, spreadAround, split, type Rng } from './rng'

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const PEOPLE = ['J. Patel', 'M. Ortiz', 'A. Kim', 'S. Novak', 'L. Haddad']
const FAIL_TASKS = [
  'Daily maintenance – photometer check',
  'QC level 2 – glucose',
  'Weekly – ISE electrode clean',
  'QC level 1 – BUN',
  'Reagent blank check',
  'Monthly calibration verification',
]
const DEPTS = ['Chemistry / Core', 'Chemistry / Stat', 'Hematology / Core', 'Microbiology / Culture', 'Molecular / PCR']
const SITE_POOL = ['Site North', 'Site East', 'Collection Site 2', 'Site West', 'Site South', 'Main Laboratory', 'Outreach Lab', 'Satellite Clinic']

function failureRows(count: number, r: Rng): TypeFailureRow[] {
  let day = 29
  return Array.from({ length: Math.min(4, count) }, () => {
    day = Math.max(1, day - int(r, 2, 8))
    return { date: fmtDate(day), task: pick(r, FAIL_TASKS), result: r() < 0.7 ? 'Out of range' : 'Failed', by: pick(r, PEOPLE) }
  })
}

type DrawnInstrument = [sn: string, dept: string, status: InstrumentStatus, score: number, f: number, n: number, d: number, q: number]

function instrumentsOf(site: Omit<TypeSite, 'list'>, r: Rng): TypeInstrument[] {
  const f = split(site.failures, site.instruments, r)
  const n = split(site.nce, site.instruments, r)
  const d = split(site.dateChanges, site.instruments, r)
  const q = split(site.otherQa, site.instruments, r)
  const scores = spreadAround(site.score, site.instruments, r)
  return Array.from({ length: site.instruments }, (_, i) => ({
    id: `sn-${i + 1}`,
    sn: String(int(r, 1000, 8999)),
    dept: pick(r, DEPTS),
    status: i < site.offline ? (i === 0 ? 'Down for maintenance' : 'Offline') : 'Online',
    score: scores[i],
    failures: f[i],
    nce: n[i],
    dateChanges: d[i],
    otherQa: q[i],
    failureRows: failureRows(f[i], r),
  }))
}

// ---- AU 700: drawn on the canvas, two levels deep ----
function au700(r: Rng): TypeSite[] {
  const northList: DrawnInstrument[] = [
    ['4471', 'Chemistry / Core', 'Online', 42.9, 14, 4, 3, 2],
    ['4472', 'Chemistry / Core', 'Down for maintenance', 61.5, 9, 3, 2, 1],
    ['5108', 'Chemistry / Stat', 'Online', 70.0, 5, 1, 1, 1],
    ['5109', 'Chemistry / Stat', 'Online', 90.9, 2, 1, 1, 0],
    ['6020', 'Chemistry / Core', 'Online', 100.0, 1, 0, 0, 0],
    ['6021', 'Chemistry / Core', 'Online', 100.0, 0, 0, 0, 0],
  ]
  const north: TypeInstrument[] = northList.map(([sn, dept, status, score, f, n, d, q], i) => ({
    id: `sn-${i + 1}`,
    sn,
    dept,
    status,
    score,
    failures: f,
    nce: n,
    dateChanges: d,
    otherQa: q,
    failureRows:
      sn === '4471'
        ? [
            { date: 'Oct 29, 2026', task: 'Daily maintenance – photometer check', result: 'Out of range', by: 'J. Patel' },
            { date: 'Oct 22, 2026', task: 'QC level 2 – glucose', result: 'Out of range', by: 'M. Ortiz' },
            { date: 'Oct 14, 2026', task: 'Weekly – ISE electrode clean', result: 'Failed', by: 'J. Patel' },
            { date: 'Oct 3, 2026', task: 'QC level 1 – BUN', result: 'Out of range', by: 'A. Kim' },
          ]
        : failureRows(f, r),
  }))
  const rest: Omit<TypeSite, 'list'>[] = [
    { id: 'site-east', name: 'Site East', score: 64.0, instruments: 5, online: 4, offline: 1, failures: 24, nce: 6, dateChanges: 5, otherQa: 3 },
    { id: 'collection-site-2', name: 'Collection Site 2', score: 82.1, instruments: 4, online: 4, offline: 0, failures: 18, nce: 1, dateChanges: 0, otherQa: 1 },
    { id: 'site-west', name: 'Site West', score: 91.0, instruments: 5, online: 5, offline: 0, failures: 9, nce: 2, dateChanges: 1, otherQa: 0 },
    { id: 'site-south', name: 'Site South', score: 93.8, instruments: 4, online: 3, offline: 1, failures: 4, nce: 0, dateChanges: 1, otherQa: 0 },
  ]
  return [
    {
      id: 'site-north', name: 'Site North', score: 58.3, instruments: 6, online: 5, offline: 1, failures: 31, nce: 9, dateChanges: 7, otherQa: 4,
      list: north, downSince: 'Oct 27',
    },
    ...rest.map((s) => ({ ...s, list: instrumentsOf(s, r), downSince: s.offline ? 'Oct 20' : undefined })),
  ]
}

function genSites(t: { name: string; score: number | null; instruments: number; offline: number; failures: number; siteCount: number }, offset: number, r: Rng): TypeSite[] {
  const k = t.siteCount
  const inst = split(t.instruments, k, r).map((x) => Math.max(1, x))
  const f = split(t.failures, k, r)
  const scores = spreadAround(t.score, k, r)
  return Array.from({ length: k }, (_, i) => {
    const name = SITE_POOL[(offset + i) % SITE_POOL.length]
    const offline = i === 0 ? Math.min(t.offline, inst[i]) : 0
    const base = {
      id: slug(name),
      name,
      score: scores[i],
      instruments: inst[i],
      online: inst[i] - offline,
      offline,
      failures: f[i],
      nce: int(r, 0, 4),
      dateChanges: int(r, 0, 3),
      otherQa: int(r, 0, 3),
    }
    return { ...base, list: instrumentsOf(base, r), downSince: offline ? 'Oct 20' : undefined }
  })
}

type Def = [name: string, score: number | null, instruments: number, offline: number, failures: number, sites: number]
const DEFS: Def[] = [
  ['AU 700', 71.4, 24, 3, 86, 5],
  ['Manual Wright Stain', 74.6, 9, 0, 7, 3],
  ['Cepheid GeneXpert', 77.9, 8, 0, 6, 4],
  ['Roche cobas c503', 78.8, 5, 0, 4, 2],
  ['Sysmex XN-2000', 83.4, 18, 0, 12, 4],
  ['Beckman DxH 900', 88.9, 7, 0, 5, 3],
  ['Abbott Architect ci4100', 89.3, 20, 0, 5, 4],
  ['BD Phoenix M50', 96.8, 6, 0, 3, 2],
  // The canvas draws 8 of the 27 types: the rest are 3 more in 80–89, 14 at 90 or above and 2 with no data.
  ['Siemens Atellica CI', 89.5, 12, 0, 4, 3],
  ['Cobas Integra 400', 89.7, 10, 0, 3, 3],
  ['Roche cobas e411', 89.9, 6, 0, 2, 2],
  ['Bio-Rad D-10', 93.1, 4, 0, 1, 2],
  ['Sysmex CS-5100', 94.0, 5, 0, 2, 2],
  ['Stago STA-R Max', 91.2, 6, 0, 2, 3],
  ['Ortho Vitros 5600', 95.5, 8, 0, 2, 3],
  ['Radiometer ABL90 Flex', 97.4, 14, 0, 1, 4],
  ['Werfen GEM Premier 5000', 92.6, 9, 0, 2, 3],
  ['VIDAS 3', 98.3, 7, 0, 1, 2],
  ['bioMérieux VITEK 2', 90.8, 6, 0, 2, 2],
  ['Hologic Panther', 99.1, 5, 0, 0, 2],
  ['Leica BOND-III', 96.0, 4, 0, 1, 2],
  ['Mindray BC-6800', 91.9, 11, 0, 3, 3],
  ['Thermo Multiskan FC', 100.0, 3, 0, 0, 2],
  ['HemoCue Hb 201+', 98.8, 12, 0, 0, 4],
  ['Quidel Sofia 2', 94.7, 8, 0, 1, 3],
  ['Cobas Liat', null, 2, 0, 0, 2],
  ['Vitros ECi', null, 3, 0, 0, 1],
]

// The four types selected on the canvas's "Filtered" screen, with the figures that make its cards add up
// (2,140 reviews, engagement −3.0) and that stay within the all-types totals (10,580 reviews, 2,290 downtime hours, engagement 8.0).
export const DRAWN_FILTER_IDS = ['abbott-architect-ci4100', 'au-700', 'bd-phoenix-m50', 'beckman-dxh-900']
const DRAWN_FIGURES: Record<string, { reviews: number; downHours: number; engagement: number }> = {
  'au-700': { reviews: 1150, downHours: 1100, engagement: -4.5 },
  'abbott-architect-ci4100': { reviews: 520, downHours: 300, engagement: -2.0 },
  'beckman-dxh-900': { reviews: 330, downHours: 160, engagement: -3.5 },
  'bd-phoenix-m50': { reviews: 140, downHours: 80, engagement: -2.0 },
}

function build(): InstrumentType[] {
  const r = mulberry32(700)
  const others = DEFS.filter(([name]) => !DRAWN_FIGURES[slug(name)])
  const reviews = split(10580 - 2140, others.length, r)
  const downHours = split(2290 - 1640, others.length, r)
  // engagement of the other types: random, shifted so that all 27 average 8.0
  const raw = others.map(() => 6 + r() * 8)
  const shift = (8 * DEFS.length + 12 - raw.reduce((a, b) => a + b, 0)) / raw.length
  const engagement = raw.map((x) => Math.round((x + shift) * 10) / 10)
  let k = 0
  return DEFS.map(([name, score, instruments, offline, failures, siteCount], idx) => {
    const drawn = DRAWN_FIGURES[slug(name)]
    const i = drawn ? -1 : k++
    return {
      id: slug(name),
      name,
      score,
      instruments,
      online: instruments - offline,
      offline,
      failures,
      siteCount,
      sites: name === 'AU 700' ? au700(r) : genSites({ name, score, instruments, offline, failures, siteCount }, idx, r),
      downHours: drawn ? drawn.downHours : downHours[i],
      reviews: drawn ? drawn.reviews : reviews[i],
      engagement: drawn ? drawn.engagement : engagement[i],
      down: offline,
      mReports: offline ? 3 : int(r, 0, 1),
    }
  })
}

export const TYPES: InstrumentType[] = build()
export const typeById = (id: string) => TYPES.find((t) => t.id === id)
