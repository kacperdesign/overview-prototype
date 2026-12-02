import type { AlertRow, Department, Instrument, Metrics, Site, Unit } from './model'
import { int, mean, mulberry32, pick, round1, spreadAround, split, type Rng } from './rng'

const PEOPLE = ['Hannah Brooks', 'Marcus Tan', 'Priya Nair', 'Tomas Weber', 'Elena Rossi', 'Daniel Okafor']
const TASKS = ['Daily maintenance', 'Weekly QC', 'Monthly calibration', 'Temperature check', 'Reagent lot verification', 'Quarterly service']
const MODELS = [
  'Beckman Coulter AU 5800 Chemistry Analyzer',
  'AU 700',
  'AU 480',
  'Roche cobas c503',
  'Abbott Architect ci4100',
  'Siemens Atellica CI',
  'Sysmex XN-2000',
  'Stago STA-R Max',
  'Bio-Rad D-10',
  'Cepheid GeneXpert',
  'BD BACTEC FX',
  'Radiometer ABL90 Flex',
]
const DEPARTMENTS = [
  'Clinical Chemistry & Immunochemistry',
  'Hematology & Coagulation',
  'Microbiology',
  'Blood Bank',
  'Molecular Diagnostics',
  'Anatomic Pathology',
]
const UNITS = [
  'Core Chemistry',
  'Stat Lab',
  'Automation Line',
  'Special Chemistry',
  'Urinalysis',
  'Coagulation Bench',
  'Culture Bench',
  'Serology',
  'Transfusion Service',
  'Extraction & PCR',
  'Histology',
  'Cytology',
]

export const fmtDate = (day: number) => `Oct ${day}, 2026`

export function makeAlerts(f: number, n: number, d: number, r: Rng): AlertRow[] {
  const kinds: AlertRow['alert'][] = [
    ...Array<AlertRow['alert']>(f).fill('Failure'),
    ...Array<AlertRow['alert']>(n).fill('Noncompliant event'),
    ...Array<AlertRow['alert']>(d).fill('Date change'),
  ].sort(() => r() - 0.5)
  let day = 29
  return kinds.map((alert) => {
    day = Math.max(1, day - int(r, 1, 6))
    return { date: fmtDate(day), task: pick(r, TASKS), alert, by: alert === 'Noncompliant event' ? '—' : pick(r, PEOPLE) }
  })
}

const sumOf = <T,>(xs: T[], f: (x: T) => number) => xs.reduce((a, x) => a + f(x), 0)
const meanScore = (xs: (number | null)[]) => {
  const v = xs.filter((x): x is number => x !== null)
  return v.length ? round1(mean(v)) : null
}
const rollUp = (children: Metrics[]): Metrics => ({
  score: meanScore(children.map((c) => c.score)),
  failures: sumOf(children, (c) => c.failures),
  nce: sumOf(children, (c) => c.nce),
  dateChanges: sumOf(children, (c) => c.dateChanges),
  serviceReports: sumOf(children, (c) => c.serviceReports),
  reviews: sumOf(children, (c) => c.reviews),
})

/** Breaks a site's drawn totals down into departments, units and instruments that add up to them. */
function buildDepartments(site: Omit<Site, 'departments'>, r: Rng): Department[] {
  const nd = site.score === null ? 1 : int(r, 1, 3)
  const nu = int(r, 1, 2)
  const ni = int(r, 2, 3)
  const leaves = nd * nu * ni
  const f = split(site.failures, leaves, r)
  const n = split(site.nce, leaves, r)
  const d = split(site.dateChanges, leaves, r)
  const s = split(site.serviceReports, leaves, r)
  const rv = split(site.reviews, leaves, r)
  const scores = spreadAround(site.score, leaves, r)
  const deptNames = [...DEPARTMENTS].sort(() => r() - 0.5).slice(0, nd)
  const unitNames = [...UNITS].sort(() => r() - 0.5)
  let k = 0
  return deptNames.map((dn, di) => {
    const units: Unit[] = Array.from({ length: nu }, (_, ui) => {
      const instruments: Instrument[] = Array.from({ length: ni }, (_, ii) => {
        const m: Metrics = { score: scores[k], failures: f[k], nce: n[k], dateChanges: d[k], serviceReports: s[k], reviews: rv[k] }
        const down = site.down > 0 && k === 0
        k++
        return {
          ...m,
          id: `i${di + 1}-${ui + 1}-${ii + 1}`,
          name: `${pick(r, MODELS)} · SN ${int(r, 1000, 8999)}`,
          status: down ? 'Down for maintenance' : 'Online',
          alerts: makeAlerts(m.failures, m.nce, m.dateChanges, r),
        }
      })
      return { ...rollUp(instruments), id: `u${di + 1}-${ui + 1}`, name: unitNames[di * nu + ui], instruments }
    })
    const m = rollUp(units)
    return { ...m, id: `d${di + 1}`, name: dn, units, monthly: m.reviews > 0 ? 'open' : 'ready' }
  })
}

// ---- Eastgate: drawn on the canvas, three levels deep ----
function eastgate(): Department[] {
  const instruments: Instrument[] = [
    {
      id: 'i1-1-1',
      name: 'Beckman Coulter AU 5800 Chemistry Analyzer · SN 4471',
      status: 'Online',
      score: 0.0,
      failures: 2,
      nce: 2,
      dateChanges: 1,
      serviceReports: 0,
      reviews: 210,
      alerts: [
        { date: 'Oct 28, 2026', task: 'Daily maintenance', alert: 'Failure', by: 'Hannah Brooks' },
        { date: 'Oct 21, 2026', task: 'Daily maintenance', alert: 'Noncompliant event', by: '—' },
        { date: 'Oct 15, 2026', task: 'Weekly QC', alert: 'Failure', by: 'Marcus Tan' },
        { date: 'Oct 9, 2026', task: 'Weekly QC', alert: 'Noncompliant event', by: '—' },
        { date: 'Oct 3, 2026', task: 'Daily maintenance', alert: 'Date change', by: 'Hannah Brooks' },
      ],
    },
    {
      id: 'i1-1-2',
      name: 'AU 700 · SN 4472',
      status: 'Online',
      score: 50.0,
      failures: 1,
      nce: 1,
      dateChanges: 0,
      serviceReports: 0,
      reviews: 150,
      alerts: [
        { date: 'Oct 24, 2026', task: 'Weekly QC', alert: 'Failure', by: 'Marcus Tan' },
        { date: 'Oct 12, 2026', task: 'Daily maintenance', alert: 'Noncompliant event', by: '—' },
      ],
    },
    { id: 'i1-1-3', name: 'AU 480 · SN 2043', status: 'Online', score: 100.0, failures: 0, nce: 0, dateChanges: 0, serviceReports: 0, reviews: 0, alerts: [] },
  ]
  const unit: Unit = { ...rollUp(instruments), id: 'u1-1', name: 'Core Chemistry', instruments }
  return [{ ...rollUp([unit]), id: 'd1', name: 'Clinical Chemistry & Immunochemistry', units: [unit], monthly: 'open' }]
}

// name, score, failures, nce, date changes, service reports, reviews, monthly reports, downtime h, instrument h, engagement, down, mReports, ready
type Row = [string, number | null, number, number, number, number, number, number, number, number, number, number, number, number]
const DRAWN: Row[] = [
  ['Eastgate Clinical Laboratory', 50.0, 3, 3, 1, 0, 360, 1, 220, 4900, 7.5, 0, 0, 0],
  ['Copperfield Outpatient Lab', 68.2, 2, 2, 0, 1, 2006, 2, 150, 4800, 5.2, 0, 0, 0],
  ['Alder Bay Blood Bank', 90.6, 4, 3, 2, 2, 968, 0, 180, 4700, 6.3, 1, 2, 0],
  ['Sunfield Family Medicine Lab', 96.8, 1, 0, 1, 3, 802, 0, 60, 4733, 4.8, 0, 0, 0],
  ['Harlow Point Pathology', 100.0, 0, 0, 1, 0, 764, 4, 40, 4600, 6.9, 0, 0, 1],
  ['Millbrook Regional Medical Center', 100.0, 0, 0, 0, 1, 612, 6, 30, 4600, 5.9, 0, 0, 1],
  ['Ridgeview Community Clinic', 100.0, 3, 3, 1, 0, 540, 6, 100, 4700, 8.1, 1, 1, 0],
  ['North Pier Research Lab', 100.0, 2, 2, 0, 1, 432, 6, 80, 4700, 9.0, 0, 1, 0],
  ['Lakeshore Diagnostics', null, 4, 3, 2, 2, 366, 2, 120, 4700, 8.4, 1, 1, 0],
  ['Pinecrest Health Laboratory', null, 1, 0, 1, 3, 298, 6, 90, 4700, 8.9, 0, 0, 0],
  ['Harborview Medical Laboratory', null, 1, 0, 1, 3, 240, 6, 70, 4700, 9.3, 0, 0, 0],
  ['Westbrook Pathology Services', null, 1, 0, 1, 3, 206, 6, 60, 4700, 8.7, 0, 0, 0],
]

const PLACES = [
  'Oakridge', 'Stonebridge', 'Riverside', 'Fairmont', 'Maple Grove', 'Highland', 'Bayview', 'Summit', 'Willowbrook', 'Elmwood',
  'Cobalt Ridge', 'Silverlake', 'Redwood', 'Glenhaven', 'Ashford', 'Brightwater', 'Kingsley', 'Meadowbrook', 'Foxhall', 'Larkspur',
  'Pinewood', 'Harcourt', 'Windmere', 'Sandhurst', 'Greystone', 'Tidewater', 'Birchfield', 'Cranbrook', 'Eastmoor', 'Fernhill',
  'Hollis Park', 'Ironwood', 'Juniper Bay', 'Lindenhurst',
]
const KINDS = ['Medical Laboratory', 'Clinical Lab', 'Pathology Services', 'Diagnostics', 'Health Laboratory']
const NOT_LIVE = ['Amberleigh Women’s Clinic', 'Crestview Imaging & Lab', 'Dunmore Pediatric Lab', 'Easton Urgent Care Lab']

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

function build(): Site[] {
  const r = mulberry32(2026)
  const sites: Site[] = []
  const add = (row: Row, live = true) => {
    const [name, score, failures, nce, dateChanges, serviceReports, reviews, reportsTotal, downHours, instHours, engagement, down, mReports, ready] = row
    const base: Omit<Site, 'departments'> = {
      id: slug(name), name, live, score, failures, nce, dateChanges, serviceReports, reviews,
      reportsDone: 0, reportsTotal, ready, downHours, instHours, engagement, down, mReports,
    }
    const departments = name.startsWith('Eastgate') ? eastgate() : live ? buildDepartments(base, r) : []
    // Hours the site's instruments were in service in the range: one 730-hour month per instrument on its pages.
    const instruments = departments.reduce((a, d) => a + d.units.reduce((b, u) => b + u.instruments.length, 0), 0)
    sites.push({
      ...base,
      instHours: live ? instruments * 730 : 0,
      departments,
      ...(name.startsWith('Eastgate') ? { pageReviews: 360, pageReports: { done: 0, total: 1, ready: 0 } } : {}),
    })
  }
  DRAWN.forEach((row) => add(row))
  // The canvas draws 12 of the 46 live sites; the other 34 (2 scored, 32 with no data) carry the rest of the 10,580 reviews
  // (Eastgate's row says 360, as its own page does) and of the 2,290 downtime hours.
  const reviews = split(10580 - 360 - 2006 - 968 - 802 - 764 - 612 - 540 - 432 - 366 - 298 - 240 - 206, 34, r)
  const downs = split(2290 - 1200, 34, r)
  for (let i = 0; i < 34; i++) {
    const scored = i < 2
    add([
      `${PLACES[i]} ${KINDS[i % KINDS.length]}`,
      scored ? 100.0 : null,
      int(r, 0, 3), int(r, 0, 2), int(r, 0, 2), int(r, 0, 3), reviews[i], int(r, 0, 6),
      downs[i], 4700, round1(6 + r() * 4), 0, i === 0 ? 1 : 0, 0,
    ])
  }
  NOT_LIVE.forEach((name) => add([name, null, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], false))
  return sites
}

export const SITES: Site[] = build()
export const LIVE_SITES = SITES.filter((s) => s.live)
export const siteById = (id: string) => SITES.find((s) => s.id === id)
