export type Band = 'low' | 'mid' | 'high' | 'none'
export type ScoreTab = 'all' | Band | 'below90'

export const bandOf = (score: number | null): Band => (score === null ? 'none' : score < 80 ? 'low' : score < 90 ? 'mid' : 'high')

export interface Metrics {
  score: number | null
  failures: number
  nce: number // noncompliant events
  dateChanges: number
  serviceReports: number
  reviews: number // compliance reviews
}

export type InstrumentStatus = 'Online' | 'Offline' | 'Down for maintenance'

export interface AlertRow {
  date: string
  task: string
  alert: 'Failure' | 'Noncompliant event' | 'Date change'
  by: string
}

export interface Instrument extends Metrics {
  id: string
  name: string
  status: InstrumentStatus
  alerts: AlertRow[]
}
export interface Unit extends Metrics {
  id: string
  name: string
  instruments: Instrument[]
}
export interface Department extends Metrics {
  id: string
  name: string
  units: Unit[]
  monthly: 'open' | 'ready'
}
export interface Site extends Metrics {
  id: string
  name: string
  live: boolean
  reportsDone: number
  reportsTotal: number
  ready: number // monthly reports ready to sign
  downHours: number
  instHours: number
  engagement: number // change in completed tasks, percentage points
  down: number // instruments down for maintenance
  mReports: number // service reports in the range
  departments: Department[]
  pageReviews?: number // what the site page shows when it differs from the overview row (as drawn on the canvas)
  pageReports?: { done: number; total: number; ready: number }
}

// ---- Instrument-type flow ----
export interface TypeFailureRow {
  date: string
  task: string
  result: 'Out of range' | 'Failed'
  by: string
}
export interface TypeInstrument {
  id: string
  sn: string
  dept: string
  status: InstrumentStatus
  score: number | null
  failures: number
  nce: number
  dateChanges: number
  otherQa: number
  failureRows: TypeFailureRow[]
}
export interface TypeSite {
  id: string
  name: string
  score: number | null
  instruments: number
  online: number
  offline: number
  failures: number
  nce: number
  dateChanges: number
  otherQa: number
  list: TypeInstrument[]
  downSince?: string
}
export interface InstrumentType {
  id: string
  name: string
  score: number | null
  instruments: number
  online: number
  offline: number
  failures: number
  sites: TypeSite[]
  siteCount: number
  downHours: number
  reviews: number
  engagement: number
  down: number
  mReports: number
}

export interface Kpi {
  score: number | null
  scoreCaption: string
  reviews: number
  engagement: number
  downPct: number
  downHours: number
  downCaption?: string // type flow: "across N instruments"
  reportsDone: number
  reportsTotal: number
  ready: number
  open: number
  down: number
  mReports: number
  compliant: number
  total: number
  counts: Record<Band, number>
  bestTarget: { id: string; name: string; failures: number } | null
  below90: number
}
