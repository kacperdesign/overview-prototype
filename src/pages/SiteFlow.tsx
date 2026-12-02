import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Detail, CardRow, MiniTable, SectionCard, Stack } from '../components/common'
import { Chevron, DataTable, NumCell, inTab, type Column } from '../components/DataTable'
import { FilterBar } from '../components/FilterBar'
import { KpiCard } from '../components/Kpi'
import { PageHeader } from '../components/PageHeader'
import { LinkButton, Pill, ScoreBadge, StatusBadge, Tooltip } from '../components/ui'
import { siteKpi } from '../data/kpi'
import type { Department, Instrument, Unit } from '../data/model'
import { siteById } from '../data/sites'
import { num, pct, plural } from '../lib/format'
import { selectedSites, useFilters } from '../state/filters'
import { useToast } from '../state/toast'

const score = (s: number | null) => (s === null ? 'No data' : pct(s))

function useRootCrumb() {
  const f = useFilters()
  const k = siteKpi(selectedSites(f.siteIds), f.sitesIsAll)
  return { label: `Training Lab (${k.score === null ? '—' : pct(k.score)})`, to: '/overview' }
}

function useOpen() {
  const toast = useToast()
  return (what: string, name: string) => () => toast(`Opens ${what} for ${name}: not part of this prototype`)
}

const alertTone = (a: string) => (a === 'Date change' ? 'info' : 'danger')

/* ---------- Site -> Departments ---------- */

export function SitePage() {
  const { siteId } = useParams()
  const site = siteById(siteId ?? '')
  const nav = useNavigate()
  const toast = useToast()
  const open = useOpen()
  const root = useRootCrumb()
  if (!site || !site.live) return <Navigate to="/overview" replace />

  const deps = site.departments
  const rep = site.pageReports ?? { done: 0, total: deps.length, ready: deps.filter((d) => d.monthly === 'ready').length }
  const columns: Column<Department>[] = [
    {
      key: 'name',
      label: 'Department',
      sort: (d) => d.name,
      cell: (d) => (
        <Tooltip text={d.name}>
          <LinkButton onClick={() => nav(`/overview/sites/${site.id}/${d.id}`)} className="max-w-full truncate font-medium">
            {d.name}
          </LinkButton>
        </Tooltip>
      ),
    },
    { key: 'score', label: 'Score', align: 'right', sort: (d) => d.score, cell: (d) => <ScoreBadge score={d.score} /> },
    { key: 'units', label: 'Units', align: 'right', sort: (d) => d.units.length, cell: (d) => <span>{d.units.length}</span> },
    { key: 'f', label: 'Failures', align: 'right', sort: (d) => d.failures, cell: (d) => <NumCell value={d.failures} strong onClick={open('failures', d.name)} /> },
    { key: 'n', label: 'Noncompliant events', align: 'right', sort: (d) => d.nce, cell: (d) => <NumCell value={d.nce} strong onClick={open('noncompliant events', d.name)} /> },
    { key: 'dc', label: 'Date changes', align: 'right', sort: (d) => d.dateChanges, cell: (d) => <NumCell value={d.dateChanges} strong onClick={open('date changes', d.name)} /> },
    { key: 'sr', label: 'Service reports', align: 'right', sort: (d) => d.serviceReports, cell: (d) => <NumCell value={d.serviceReports} strong onClick={open('service reports', d.name)} /> },
    { key: 'rv', label: 'Compliance reviews', align: 'right', sort: (d) => d.reviews, cell: (d) => <NumCell value={d.reviews} strong onClick={open('compliance reviews', d.name)} /> },
    {
      key: 'm',
      label: 'Monthly report',
      align: 'right',
      sort: (d) => (d.monthly === 'open' ? 0 : 1),
      cell: (d) => (
        <Tooltip
          align="right"
          width={260}
          text={d.monthly === 'open' ? 'The month is over, but open compliance reviews block the monthly report.' : 'All compliance reviews are resolved. Open the monthly report to sign it.'}
        >
          <button type="button" onClick={() => toast(`Opens the monthly report for ${d.name}: not part of this prototype`)} className="cursor-pointer border-0 bg-transparent p-0">
            <Pill tone={d.monthly === 'open' ? 'danger' : 'success'}>{d.monthly === 'open' ? 'Still open' : 'Ready to sign'}</Pill>
          </button>
        </Tooltip>
      ),
    },
  ]
  return (
    <>
      <PageHeader title={site.name} viewBy="Site" crumbs={[root, { label: `${site.name} (${score(site.score)})` }]} />
      <CardRow>
        <KpiCard eyebrow="Site score" value={score(site.score)} caption={`Average of ${deps.length} department ${plural(deps.length, 'score')}, every department counted equally.`} />
        <KpiCard eyebrow="Compliance reviews" value={num(site.pageReviews ?? site.reviews)} tone="danger" arrow onClick={open('the noncompliance tab', site.name)} caption="Not in the score until resolved. Opens the noncompliance tab filtered to this site and range." />
        <KpiCard eyebrow="Completed reports" value={rep.done} suffix={`of ${rep.total} monthly ${plural(rep.total, 'report')}`} caption={`${rep.ready} ready to sign · ${rep.total - rep.done - rep.ready} still open`} />
      </CardRow>
      <Stack>
        <FilterBar sites chip />
        <SectionCard title="Departments" description="Active departments, plus any with a score or compliance reviews in the range." scores={deps.map((d) => d.score)}>
          {(tab) => <DataTable columns={columns} rows={deps.filter((d) => inTab(d.score, tab))} template="200px repeat(8, minmax(0, 1fr))" rowKey={(d) => d.id} />}
        </SectionCard>
      </Stack>
    </>
  )
}

/* ---------- Department -> Units ---------- */

export function DepartmentPage() {
  const { siteId, deptId } = useParams()
  const site = siteById(siteId ?? '')
  const dep = site?.departments.find((d) => d.id === deptId)
  const nav = useNavigate()
  const open = useOpen()
  const root = useRootCrumb()
  if (!site || !dep) return <Navigate to="/overview" replace />

  const columns: Column<Unit>[] = [
    { key: 'name', label: 'Unit', sort: (u) => u.name, cell: (u) => <LinkButton onClick={() => nav(`/overview/sites/${site.id}/${dep.id}/${u.id}`)} className="font-medium">{u.name}</LinkButton> },
    { key: 'score', label: 'Score', align: 'right', sort: (u) => u.score, cell: (u) => <ScoreBadge score={u.score} /> },
    { key: 'inst', label: 'Instruments', align: 'right', sort: (u) => u.instruments.length, cell: (u) => <span>{u.instruments.length}</span> },
    { key: 'f', label: 'Failures', align: 'right', sort: (u) => u.failures, cell: (u) => <NumCell value={u.failures} onClick={open('failures', u.name)} /> },
    { key: 'n', label: 'Noncompliant events', align: 'right', sort: (u) => u.nce, cell: (u) => <NumCell value={u.nce} onClick={open('noncompliant events', u.name)} /> },
    { key: 'dc', label: 'Date changes', align: 'right', sort: (u) => u.dateChanges, cell: (u) => <NumCell value={u.dateChanges} onClick={open('date changes', u.name)} /> },
    { key: 'sr', label: 'Service reports', align: 'right', sort: (u) => u.serviceReports, cell: (u) => <NumCell value={u.serviceReports} onClick={open('service reports', u.name)} /> },
    { key: 'rv', label: 'Compliance reviews', align: 'right', sort: (u) => u.reviews, cell: (u) => <NumCell value={u.reviews} strong onClick={open('compliance reviews', u.name)} /> },
  ]
  const isOpen = dep.monthly === 'open'
  return (
    <>
      <PageHeader
        title={dep.name}
        viewBy="Site"
        crumbs={[root, { label: `${site.name} (${score(site.score)})`, to: `/overview/sites/${site.id}` }, { label: `${dep.name} (${score(dep.score)})` }]}
      />
      <CardRow>
        <KpiCard eyebrow="Department score" value={score(dep.score)} caption={`Average of ${dep.units.length} unit ${plural(dep.units.length, 'score')}, every unit counted equally.`} />
        <KpiCard eyebrow="Compliance reviews" value={num(dep.reviews)} tone="danger" arrow onClick={open('the noncompliance tab', dep.name)} caption="Not in the score until resolved. Opens the noncompliance tab filtered to this department and range." />
        <KpiCard
          eyebrow="Monthly report"
          value={isOpen ? 'Still open' : 'Ready to sign'}
          tone={isOpen ? 'danger' : 'default'}
          arrow
          onClick={open('the monthly report', dep.name)}
          caption={isOpen ? 'Month is over, compliance reviews remain. Open the monthly report.' : 'All compliance reviews are resolved. Open the monthly report.'}
        />
      </CardRow>
      <Stack>
        <FilterBar sites chip />
        <SectionCard title="Units" description="Current units, plus any with a score or compliance reviews in the range." scores={dep.units.map((u) => u.score)}>
          {(tab) => <DataTable columns={columns} rows={dep.units.filter((u) => inTab(u.score, tab))} template="280px repeat(7, minmax(0, 1fr))" rowKey={(u) => u.id} />}
        </SectionCard>
      </Stack>
    </>
  )
}

/* ---------- Unit -> Instruments ---------- */

export function UnitPage() {
  const { siteId, deptId, unitId } = useParams()
  const site = siteById(siteId ?? '')
  const dep = site?.departments.find((d) => d.id === deptId)
  const unit = dep?.units.find((u) => u.id === unitId)
  const f = useFilters()
  const toast = useToast()
  const open = useOpen()
  const root = useRootCrumb()
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(unit ? unit.instruments.filter((i) => i.alerts.length).slice(0, 1).map((i) => i.id) : []))
  if (!site || !dep || !unit) return <Navigate to="/overview" replace />

  const toggle = (id: string) =>
    setExpanded((s) => {
      const n = new Set(s)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  const online = unit.instruments.filter((i) => i.status === 'Online').length
  const down = unit.instruments.filter((i) => i.status === 'Down for maintenance').length
  const offline = unit.instruments.filter((i) => i.status === 'Offline').length

  const columns: Column<Instrument>[] = [
    {
      key: 'name',
      label: 'Instrument',
      sort: (i) => i.name,
      cell: (i) => {
        const can = i.alerts.length > 0
        return (
          <button type="button" aria-expanded={can ? expanded.has(i.id) : undefined} onClick={() => (can ? toggle(i.id) : toast(`${i.name}: no tasks with alerts in this range`))} className="flex max-w-full cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-left">
            {can ? <Chevron open={expanded.has(i.id)} /> : <span className="w-4 shrink-0" />}
            <span className="truncate font-medium text-primary-600 hover:underline">{i.name}</span>
          </button>
        )
      },
    },
    { key: 'status', label: 'Status', align: 'right', sort: (i) => i.status, cell: (i) => <StatusBadge status={i.status} /> },
    { key: 'score', label: 'Score', align: 'right', sort: (i) => i.score, cell: (i) => <ScoreBadge score={i.score} /> },
    { key: 'f', label: 'Failures', align: 'right', sort: (i) => i.failures, cell: (i) => <NumCell value={i.failures} strong onClick={open('failures', i.name)} /> },
    { key: 'n', label: 'Noncompliant events', align: 'right', sort: (i) => i.nce, cell: (i) => <NumCell value={i.nce} strong onClick={open('noncompliant events', i.name)} /> },
    { key: 'dc', label: 'Date changes', align: 'right', sort: (i) => i.dateChanges, cell: (i) => <NumCell value={i.dateChanges} strong onClick={open('date changes', i.name)} /> },
    { key: 'sr', label: 'Service reports', align: 'right', sort: (i) => i.serviceReports, cell: (i) => <NumCell value={i.serviceReports} strong onClick={open('service reports', i.name)} /> },
    { key: 'rv', label: 'Compliance reviews', align: 'right', sort: (i) => i.reviews, cell: (i) => <NumCell value={i.reviews} strong onClick={open('compliance reviews', i.name)} /> },
  ]
  const detail = (i: Instrument) =>
    i.alerts.length ? (
      <Detail caption={`Tasks with alerts on this instrument, ${f.rangeLabel}. Tasks with no alerts are not listed.`} link="Open the instrument page" onLink={open('the instrument page', i.name)}>
        <MiniTable
          cols={[{ label: 'Date' }, { label: 'Task' }, { label: 'Alert' }, { label: 'Performed by' }]}
          template="160px 465px 240px minmax(0, 1fr)"
          rows={i.alerts}
          cells={(a) => [
            a.date,
            <LinkButton key="t" onClick={open('the task', a.task)} className="font-medium">{a.task}</LinkButton>,
            <Pill key="a" tone={alertTone(a.alert)}>{a.alert}</Pill>,
            <span key="b" className={a.by === '—' ? 'text-gray-500' : ''}>{a.by}</span>,
          ]}
        />
      </Detail>
    ) : null

  return (
    <>
      <PageHeader
        title={unit.name}
        viewBy="Site"
        crumbs={[
          root,
          { label: `${site.name} (${score(site.score)})`, to: `/overview/sites/${site.id}` },
          { label: `${dep.name} (${score(dep.score)})`, to: `/overview/sites/${site.id}/${dep.id}` },
          { label: `${unit.name} (${score(unit.score)})` },
        ]}
      />
      <CardRow>
        <KpiCard eyebrow="Unit score" value={score(unit.score)} caption={`Calculated from all records of its ${unit.instruments.length} ${plural(unit.instruments.length, 'instrument')}.`} />
        <KpiCard eyebrow="Status" value={online} suffix={`of ${unit.instruments.length} online`} caption={`${offline} offline  ·  ${down} down for maintenance`} />
        <KpiCard eyebrow="Compliance reviews" value={num(unit.reviews)} tone="danger" arrow onClick={open('the noncompliance tab', unit.name)} caption="Not in the score until resolved. Opens the noncompliance tab filtered to this unit and range." />
      </CardRow>
      <Stack>
        <FilterBar sites chip />
        <SectionCard title="Instruments" description="Current instruments, plus any with a score or compliance reviews in the range." scores={unit.instruments.map((i) => i.score)}>
          {(tab) => <DataTable columns={columns} rows={unit.instruments.filter((i) => inTab(i.score, tab))} template="280px repeat(7, minmax(0, 1fr))" rowKey={(i) => i.id} detail={detail} isOpen={(i) => expanded.has(i.id)} />}
        </SectionCard>
      </Stack>
    </>
  )
}

