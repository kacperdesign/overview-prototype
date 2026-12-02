import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { CardRow, Detail, MiniTable, SectionCard, Stack } from '../components/common'
import { Chevron, DataTable, NumCell, inTab, type Column } from '../components/DataTable'
import { FilterBar } from '../components/FilterBar'
import { KpiCard } from '../components/Kpi'
import { PageHeader } from '../components/PageHeader'
import { LinkButton, Pill, ScoreBadge, StatusBadge } from '../components/ui'
import { typeKpi } from '../data/kpi'
import type { TypeInstrument, TypeSite } from '../data/model'
import { typeById } from '../data/types'
import { pct, plural } from '../lib/format'
import { selectedTypes, useFilters } from '../state/filters'
import { useToast } from '../state/toast'

const score = (s: number | null) => (s === null ? 'No data' : pct(s))

function useRootCrumb() {
  const f = useFilters()
  const k = typeKpi(selectedTypes(f.typeIds), f.typesIsAll)
  return { label: `Training Lab (${k.score === null ? '—' : pct(k.score)})`, to: '/overview/types' }
}

function useOpen() {
  const toast = useToast()
  return (what: string, name: string) => () => toast(`Opens ${what} for ${name}: not part of this prototype`)
}

/* ---------- Instrument type -> Sites ---------- */

export function TypePage() {
  const { typeId } = useParams()
  const type = typeById(typeId ?? '')
  const nav = useNavigate()
  const open = useOpen()
  const root = useRootCrumb()
  if (!type) return <Navigate to="/overview/types" replace />

  const sites = type.sites
  const top2 = [...sites].sort((a, b) => b.failures - a.failures).slice(0, 2)
  const columns: Column<TypeSite>[] = [
    { key: 'name', label: 'Site', sort: (s) => s.name, cell: (s) => <LinkButton onClick={() => nav(`/overview/types/${type.id}/${s.id}`)} className="font-medium">{s.name}</LinkButton> },
    { key: 'score', label: 'Score', align: 'right', sort: (s) => s.score, cell: (s) => <ScoreBadge score={s.score} /> },
    { key: 'inst', label: 'Instruments', align: 'right', sort: (s) => s.instruments, cell: (s) => <span>{s.instruments}</span> },
    { key: 'on', label: 'Online / offline', align: 'right', sort: (s) => s.online, cell: (s) => <span>{`${s.online} / ${s.offline}`}</span> },
    { key: 'f', label: 'Failures', align: 'right', sort: (s) => s.failures, cell: (s) => <NumCell value={s.failures} strong onClick={open('failures', s.name)} /> },
    { key: 'n', label: 'Noncompliant events', align: 'right', sort: (s) => s.nce, cell: (s) => <NumCell value={s.nce} strong onClick={open('noncompliant events', s.name)} /> },
    { key: 'dc', label: 'Date changes', align: 'right', sort: (s) => s.dateChanges, cell: (s) => <NumCell value={s.dateChanges} strong onClick={open('date changes', s.name)} /> },
    { key: 'q', label: 'Other QA alerts', align: 'right', sort: (s) => s.otherQa, cell: (s) => <NumCell value={s.otherQa} strong onClick={open('other QA alerts', s.name)} /> },
  ]
  return (
    <>
      <PageHeader title={type.name} viewBy="Instrument type" crumbs={[root, { label: 'Instrument types', to: '/overview/types' }, { label: `${type.name} (${score(type.score)})` }]} />
      <CardRow>
        <KpiCard eyebrow={`${type.name} score`} value={score(type.score)} caption={`Average across ${sites.length} ${plural(sites.length, 'site')}, every site counted equally.`} />
        <KpiCard
          eyebrow="Instruments"
          value={type.instruments}
          suffix={`at ${type.siteCount} ${plural(type.siteCount, 'site')}`}
          caption={`${type.online} online  ·  ${type.offline} offline or down for maintenance`}
        />
        <KpiCard
          eyebrow="Failures"
          value={type.failures}
          tone="danger"
          caption={top2.length === 2 && type.failures > 0 ? `${top2.length} sites hold ${top2[0].failures + top2[1].failures} of ${type.failures} failures.` : `${type.failures} ${plural(type.failures, 'failure')} in this range.`}
        />
      </CardRow>
      <Stack>
        <FilterBar types chip />
        <SectionCard title="Sites" description="Every site that uses this instrument type." scores={sites.map((s) => s.score)}>
          {(tab) => <DataTable columns={columns} rows={sites.filter((s) => inTab(s.score, tab))} template="280px repeat(7, minmax(0, 1fr))" rowKey={(s) => s.id} defaultSort={{ key: 'f', dir: 'desc' }} />}
        </SectionCard>
        <section className="rounded-xl border border-gray-200 bg-gray-50 px-3 pb-3">
          <div className="px-3 py-4">
            <h2 className="m-0 font-heading text-[16px] leading-6 font-semibold text-gray-950">How to read this table</h2>
            <p className="m-0 text-[14px] leading-[22px] text-gray-600">One row per site, with its {type.name} instruments combined.</p>
          </div>
          <dl className="m-0 mx-3 border-t border-gray-200">
            {(
              [
                ['Noncompliant events, date changes', 'High counts point to people.'],
                ['Failures', 'High failures with everything else low point to the instrument.'],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[280px_1fr] gap-4 border-b border-gray-200 py-3 last:border-b-0">
                <dt className="text-[14px] leading-[22px] font-semibold">{k}</dt>
                <dd className="m-0 text-[14px] leading-[22px] text-gray-600">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      </Stack>
    </>
  )
}

/* ---------- Site -> Instruments of that type ---------- */

export function TypeSitePage() {
  const { typeId, siteId } = useParams()
  const type = typeById(typeId ?? '')
  const site = type?.sites.find((s) => s.id === siteId)
  const toast = useToast()
  const open = useOpen()
  const root = useRootCrumb()
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(site ? site.list.filter((i) => i.failures > 0).slice(0, 1).map((i) => i.id) : []))
  if (!type || !site) return <Navigate to="/overview/types" replace />

  const toggle = (id: string) =>
    setExpanded((s) => {
      const n = new Set(s)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  const top2 = [...site.list].sort((a, b) => b.failures - a.failures).slice(0, 2)
  const label = (i: TypeInstrument) => `${type.name} · SN ${i.sn}`
  const columns: Column<TypeInstrument>[] = [
    {
      key: 'name',
      label: 'Instrument',
      sort: (i) => i.sn,
      cell: (i) => {
        const can = i.failures > 0
        return (
          <button type="button" aria-expanded={can ? expanded.has(i.id) : undefined} onClick={() => (can ? toggle(i.id) : toast(`${label(i)}: no failures in this range`))} className="flex max-w-full cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-left">
            {can ? <Chevron open={expanded.has(i.id)} /> : <span className="w-4 shrink-0" />}
            <span className="truncate font-medium text-primary-600 hover:underline">{label(i)}</span>
          </button>
        )
      },
    },
    { key: 'dept', label: 'Department / unit', align: 'right', sort: (i) => i.dept, cell: (i) => <span>{i.dept}</span> },
    { key: 'status', label: 'Status', align: 'right', sort: (i) => i.status, cell: (i) => <StatusBadge status={i.status} /> },
    { key: 'score', label: 'Score', align: 'right', sort: (i) => i.score, cell: (i) => <ScoreBadge score={i.score} /> },
    { key: 'f', label: 'Failures', align: 'right', sort: (i) => i.failures, cell: (i) => <NumCell value={i.failures} strong onClick={open('failures', label(i))} /> },
    { key: 'n', label: 'Noncompliant events', align: 'right', sort: (i) => i.nce, cell: (i) => <NumCell value={i.nce} strong onClick={open('noncompliant events', label(i))} /> },
    { key: 'dc', label: 'Date changes', align: 'right', sort: (i) => i.dateChanges, cell: (i) => <NumCell value={i.dateChanges} strong onClick={open('date changes', label(i))} /> },
    { key: 'q', label: 'Other QA alerts', align: 'right', sort: (i) => i.otherQa, cell: (i) => <NumCell value={i.otherQa} strong onClick={open('other QA alerts', label(i))} /> },
  ]
  const detail = (i: TypeInstrument) =>
    i.failures > 0 ? (
      <Detail
        caption={i.failures > i.failureRows.length ? `Latest ${i.failureRows.length} of ${i.failures} failures on SN ${i.sn}.` : `All ${i.failures} ${plural(i.failures, 'failure')} on SN ${i.sn}.`}
        link="Open all failures"
        onLink={open('all failures', label(i))}
      >
        <MiniTable
          cols={[{ label: 'Date' }, { label: 'Task' }, { label: 'Result' }, { label: 'Performed by' }]}
          template="160px 545px 200px minmax(0, 1fr)"
          rows={i.failureRows}
          cells={(r) => [
            r.date,
            <LinkButton key="t" onClick={open('the task', r.task)} className="font-medium">{r.task}</LinkButton>,
            <Pill key="r" tone="danger">{r.result}</Pill>,
            r.by,
          ]}
        />
      </Detail>
    ) : null

  const online = site.list.filter((i) => i.status === 'Online').length
  const down = site.list.length - online
  return (
    <>
      <PageHeader
        title={`${type.name} at ${site.name}`}
        viewBy="Instrument type"
        crumbs={[
          root,
          { label: 'Instrument types', to: '/overview/types' },
          { label: `${type.name} (${score(type.score)})`, to: `/overview/types/${type.id}` },
          { label: `${site.name} (${score(site.score)})` },
        ]}
      />
      <CardRow>
        <KpiCard eyebrow={`${type.name} at ${site.name}`} value={score(site.score)} caption={`Average of ${site.list.length} ${plural(site.list.length, 'instrument')}, every instrument counted equally.`} />
        <KpiCard
          eyebrow="Status"
          value={online}
          suffix={`of ${site.list.length} online`}
          caption={down > 0 ? `${down} down for maintenance${site.downSince ? ` since ${site.downSince}` : ''}` : 'All instruments online'}
        />
        <KpiCard
          eyebrow="Failures"
          value={site.failures}
          tone="danger"
          caption={top2[0] && top2[0].failures > 0 && top2.length === 2 ? `SN ${top2[0].sn} and SN ${top2[1].sn} hold ${top2[0].failures + top2[1].failures} of ${site.failures}.` : `${site.failures} ${plural(site.failures, 'failure')} in this range.`}
        />
      </CardRow>
      <Stack>
        <FilterBar types chip />
        <SectionCard title="Instruments" description={`Every ${type.name} at this site.`} scores={site.list.map((i) => i.score)}>
          {(tab) => (
            <DataTable
              columns={columns}
              rows={site.list.filter((i) => inTab(i.score, tab))}
              template="280px 150px 190px repeat(5, minmax(0, 1fr))"
              rowKey={(i) => i.id}
              defaultSort={{ key: 'f', dir: 'desc' }}
              detail={detail}
              isOpen={(i) => expanded.has(i.id)}
            />
          )}
        </SectionCard>
      </Stack>
    </>
  )
}
