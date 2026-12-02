import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'
import { BandChip, EngagementCard, Hero, HeroLink, KpiCard } from '../components/Kpi'
import { FilterBanner, FilterBar } from '../components/FilterBar'
import { DataTable, GroupBy, NumCell, ScoreTabs, inTab, type Column } from '../components/DataTable'
import { LinkButton, ScoreBadge, cx } from '../components/ui'
import { siteKpi, typeKpi } from '../data/kpi'
import type { InstrumentType, ScoreTab, Site } from '../data/model'
import { LIVE_SITES, SITES } from '../data/sites'
import { TYPES } from '../data/types'
import { countBands } from '../components/common'
import { num, pct, plural } from '../lib/format'
import { selectedSites, selectedTypes, useFilters } from '../state/filters'
import { useToast } from '../state/toast'

const DOTS = { low: 'bg-danger-500', mid: 'bg-warning-500', high: 'bg-success-500', none: 'bg-gray-300' }

export function Overview({ mode }: { mode: 'site' | 'type' }) {
  const f = useFilters()
  const nav = useNavigate()
  const toast = useToast()
  const [tab, setTab] = useState<ScoreTab>('all')

  const sites = useMemo(() => selectedSites(f.siteIds), [f.siteIds])
  const types = useMemo(() => selectedTypes(f.typeIds), [f.typeIds])
  const kpi = useMemo(() => (mode === 'site' ? siteKpi(sites, f.sitesIsAll) : typeKpi(types, f.typesIsAll)), [mode, sites, types, f.sitesIsAll, f.typesIsAll])

  const showTab = (t: ScoreTab) => {
    setTab(t)
    requestAnimationFrame(() => document.getElementById('overview-table')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }
  const soon = (what: string) => () => toast(`${what}: not part of this prototype`)

  const filtered = mode === 'site' ? !f.sitesIsAll : !f.typesIsAll
  const bannerText =
    mode === 'site'
      ? `Showing ${sites.length} of ${f.hideNotLive ? LIVE_SITES.length : SITES.length} sites. Cards and table reflect the selected sites only.`
      : `Showing ${types.length} of ${TYPES.length} instrument types. Cards and table reflect the selected types only.`

  const chips = (
    <div className="grid grid-cols-[129px_129px] gap-x-[9px] gap-y-2">
      <BandChip dot={DOTS.low} count={kpi.counts.low} label="79 or below" onClick={() => showTab('low')} />
      <BandChip dot={DOTS.mid} count={kpi.counts.mid} label="80–89" onClick={() => showTab('mid')} />
      <BandChip dot={DOTS.high} count={kpi.counts.high} label="90 or above" onClick={() => showTab('high')} />
      <BandChip dot={DOTS.none} count={kpi.counts.none} label="No data" onClick={() => showTab('none')} />
    </div>
  )

  const best = kpi.bestTarget
  const goBest = () => {
    if (!best) return
    nav(mode === 'site' ? `/overview/sites/${best.id}` : `/overview/types/${best.id}`)
  }

  return (
    <>
      <PageHeader title="Overview" />
      <div className={cx('mt-8 gap-3', mode === 'site' ? 'flex' : 'grid grid-cols-3')}>
        {mode === 'site' ? (
          <Hero>
            <div className="flex flex-col gap-3">
              <span className="eyebrow !text-gray-800">
                {`${kpi.compliant} of ${kpi.total} sites in compliance`}
              </span>
              <div className="flex items-center justify-between">
                <span className="font-heading text-[80px] leading-[80px] font-semibold text-gray-800">{kpi.compliant}</span>
                {chips}
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <HeroLink onClick={() => showTab('below90')}>{`Check the ${kpi.below90} ${plural(kpi.below90, 'site')} below 90`}</HeroLink>
              {best && (
                <HeroLink onClick={goBest}>
                  {`Review ${best.name}: ${best.failures} ${plural(best.failures, 'failure')}`}
                </HeroLink>
              )}
            </div>
          </Hero>
        ) : (
          <Hero fill>
            <div className="flex flex-col gap-2">
              <span className="eyebrow !text-gray-800">Compliance score by instrument type</span>
              <span className="font-heading text-[80px] leading-[80px] font-semibold text-gray-800">{kpi.score === null ? '—' : pct(kpi.score)}</span>
              <span className="text-[12px] leading-[18px] text-gray-800">{kpi.scoreCaption}</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <HeroLink onClick={() => showTab('below90')}>{`Check the ${kpi.below90} instrument ${plural(kpi.below90, 'type')} below 90`}</HeroLink>
              {best && <HeroLink onClick={goBest}>{`Review ${best.name}, the type with the most failures`}</HeroLink>}
            </div>
          </Hero>
        )}
        {mode === 'site' ? (
          <div className="grid flex-1 grid-cols-3 gap-3">
            <KpiCard eyebrow="Customer score" value={kpi.score === null ? '—' : pct(kpi.score)} caption={kpi.scoreCaption} />
            <KpiCard eyebrow="Compliance reviews" value={num(kpi.reviews)} tone="danger" caption="Not in score until resolved" onClick={soon('Opens the noncompliance tab')} />
            <EngagementCard value={kpi.engagement} caption="Completed tasks vs the previous period" onClick={soon('Opens the engagement report')} />
            <KpiCard eyebrow="Downtime by site" value={pct(kpi.downPct)} suffix={`${num(kpi.downHours)} hours down`} arrow onClick={soon('Opens downtime by site')} caption="Unplanned downtime as a share of all hours in the range" />
            <KpiCard eyebrow="Completed reports" value={kpi.reportsDone} suffix={`of ${kpi.reportsTotal} reports`} caption={`${kpi.ready} ready to sign  ·  ${kpi.open} still open`} />
            <KpiCard eyebrow="Down for maintenance" value={kpi.down} suffix={plural(kpi.down, 'instrument')} arrow onClick={soon('Opens instruments down for maintenance')} caption={`${kpi.mReports} service ${plural(kpi.mReports, 'report')} in this range`} />
          </div>
        ) : (
          <div className="col-span-2 grid grid-cols-2 gap-3">
            <KpiCard eyebrow="Downtime by instrument type" value={pct(kpi.downPct)} suffix={`${num(kpi.downHours)} hours down`} arrow onClick={soon('Opens downtime by instrument type')} caption={`Unplanned downtime as a share of all hours in the range (planned maintenance excluded), ${kpi.downCaption}.`} />
            <KpiCard eyebrow="Compliance reviews" value={num(kpi.reviews)} tone="danger" arrow onClick={soon('Opens the noncompliance tab')} caption="Not in scores until resolved. Opens the noncompliance tab with these instrument types and dates applied." />
            <EngagementCard value={kpi.engagement} caption="Completed tasks vs the previous period." onClick={soon('Opens the engagement report')} />
            <KpiCard eyebrow="Down for maintenance" value={kpi.down} suffix={plural(kpi.down, 'instrument')} arrow onClick={soon('Opens instruments down for maintenance')} caption={`${kpi.mReports} service ${plural(kpi.mReports, 'report')} in this range.`} />
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-6">
        <FilterBar sites types={mode === 'type'} />
        {filtered && <FilterBanner text={bannerText} onClear={mode === 'site' ? f.clearSites : f.clearTypes} />}
        <section id="overview-table" className="scroll-mt-6 rounded-xl border border-gray-200 bg-white px-3 pb-3">
          {mode === 'site' ? <SiteTable sites={sites} tab={tab} setTab={setTab} /> : <TypeTable types={types} tab={tab} setTab={setTab} />}
        </section>
      </div>
    </>
  )
}

function groupBy(nav: ReturnType<typeof useNavigate>, mode: 'site' | 'type') {
  return <GroupBy value={mode} onChange={(v) => nav(v === 'site' ? '/overview' : '/overview/types')} />
}

function SiteTable({ sites, tab, setTab }: { sites: Site[]; tab: ScoreTab; setTab: (t: ScoreTab) => void }) {
  const nav = useNavigate()
  const toast = useToast()
  const open = (what: string, name: string) => () => toast(`Opens ${what} for ${name}: not part of this prototype`)
  const columns: Column<Site>[] = [
    { key: 'name', label: 'Site', sort: (s) => s.name, cell: (s) => <LinkButton onClick={() => nav(`/overview/sites/${s.id}`)} className="font-medium">{s.name}</LinkButton> },
    { key: 'score', label: 'Score', align: 'right', sort: (s) => s.score, cell: (s) => <ScoreBadge score={s.score} /> },
    { key: 'failures', label: 'Failures', align: 'right', sort: (s) => s.failures, cell: (s) => <NumCell value={s.failures} onClick={open('failures', s.name)} /> },
    { key: 'nce', label: 'Noncompliant events', align: 'right', sort: (s) => s.nce, cell: (s) => <NumCell value={s.nce} onClick={open('noncompliant events', s.name)} /> },
    { key: 'dc', label: 'Date changes', align: 'right', sort: (s) => s.dateChanges, cell: (s) => <NumCell value={s.dateChanges} onClick={open('date changes', s.name)} /> },
    { key: 'sr', label: 'Service reports', align: 'right', sort: (s) => s.serviceReports, cell: (s) => <NumCell value={s.serviceReports} onClick={open('service reports', s.name)} /> },
    { key: 'rv', label: 'Compliance reviews', align: 'right', sort: (s) => s.reviews, cell: (s) => <NumCell value={s.reviews} strong onClick={open('compliance reviews', s.name)} /> },
    { key: 'rep', label: 'Completed reports', align: 'right', sort: (s) => s.reportsTotal, cell: (s) => <span>{`${s.reportsDone} of ${s.reportsTotal}`}</span> },
  ]
  const rows = sites.filter((s) => inTab(s.score, tab))
  return (
    <>
      <ScoreTabs counts={countBands(sites.map((s) => s.score))} total={sites.length} active={tab} onChange={setTab} right={groupBy(nav, 'site')} />
      <DataTable columns={columns} rows={rows} template="280px repeat(7, minmax(0, 1fr))" rowKey={(s) => s.id} defaultSort={{ key: 'score', dir: 'asc' }} />
    </>
  )
}

function TypeTable({ types, tab, setTab }: { types: InstrumentType[]; tab: ScoreTab; setTab: (t: ScoreTab) => void }) {
  const nav = useNavigate()
  const toast = useToast()
  const columns: Column<InstrumentType>[] = [
    {
      key: 'name',
      label: 'Instrument type',
      sort: (t) => t.name,
      cell: (t) => (
        <span className="-my-1 flex flex-col items-start">
          <LinkButton onClick={() => nav(`/overview/types/${t.id}`)} className="font-medium">{t.name}</LinkButton>
          <span className="text-[12px] leading-[18px] text-gray-600">{`At ${t.siteCount} ${plural(t.siteCount, 'site')}`}</span>
        </span>
      ),
    },
    { key: 'score', label: 'Score', align: 'right', sort: (t) => t.score, cell: (t) => <ScoreBadge score={t.score} /> },
    { key: 'inst', label: 'Instruments', align: 'right', sort: (t) => t.instruments, cell: (t) => <span>{t.instruments}</span> },
    { key: 'on', label: 'Online / offline', align: 'right', sort: (t) => t.online, cell: (t) => <span>{`${t.online} / ${t.offline}`}</span> },
    { key: 'fail', label: 'Failures', align: 'right', sort: (t) => t.failures, cell: (t) => <NumCell value={t.failures} onClick={() => toast(`Opens failures for ${t.name}: not part of this prototype`)} /> },
  ]
  const rows = types.filter((t) => inTab(t.score, tab))
  return (
    <>
      <ScoreTabs counts={countBands(types.map((t) => t.score))} total={types.length} active={tab} onChange={setTab} right={groupBy(nav, 'type')} />
      <DataTable columns={columns} rows={rows} template="280px repeat(4, minmax(0, 1fr))" rowKey={(t) => t.id} defaultSort={{ key: 'score', dir: 'asc' }} />
    </>
  )
}
