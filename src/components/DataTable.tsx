import { useMemo, useState, type ReactNode } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { bandOf, type Band, type ScoreTab } from '../data/model'
import { SortIcon, cx, type SortDir } from './ui'

export interface Column<T> {
  key: string
  label: ReactNode
  align?: 'left' | 'right'
  sort?: (row: T) => number | string | null
  cell: (row: T) => ReactNode
}

interface Props<T> {
  columns: Column<T>[]
  rows: T[]
  template: string
  rowKey: (row: T) => string
  defaultSort?: { key: string; dir: SortDir }
  detail?: (row: T) => ReactNode | null
  isOpen?: (row: T) => boolean
}

/** Sortable grid table. Empty scores always sink to the bottom, whichever way the column is sorted. */
export function DataTable<T>({ columns, rows, template, rowKey, defaultSort, detail, isOpen }: Props<T>) {
  const [sort, setSort] = useState(defaultSort ?? null)
  const sorted = useMemo(() => {
    const col = columns.find((c) => c.key === sort?.key)
    if (!col?.sort || !sort) return rows
    const get = col.sort
    return [...rows].sort((a, b) => {
      const x = get(a)
      const y = get(b)
      if (x === null && y === null) return 0
      if (x === null) return 1
      if (y === null) return -1
      const d = typeof x === 'string' ? x.localeCompare(y as string) : x - (y as number)
      return sort.dir === 'asc' ? d : -d
    })
  }, [rows, columns, sort])
  const click = (c: Column<T>) => {
    if (!c.sort) return
    setSort((s) => (s?.key === c.key ? { key: c.key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key: c.key, dir: 'asc' }))
  }
  return (
    <div className="thin-scroll overflow-x-auto rounded-xl border border-gray-200 bg-white">
     <div className="min-w-[1040px]">
      <div className="grid h-12 border-b border-gray-200 bg-gray-50" style={{ gridTemplateColumns: template }}>
        {columns.map((c, i) => (
          <div key={c.key} className={cx('flex items-center py-1.5', i === 0 ? 'pr-2 pl-3' : 'border-l border-gray-200 px-2', c.align === 'right' && 'justify-end')}>
            <button
              type="button"
              disabled={!c.sort}
              onClick={() => click(c)}
              aria-sort={sort?.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
              className={cx('flex min-w-0 items-center gap-1.5 border-0 bg-transparent p-0 text-[12px] leading-[18px] text-gray-600', c.align === 'right' ? 'text-right' : 'text-left', c.sort ? 'cursor-pointer hover:text-gray-950' : 'cursor-default')}
            >
              <span>{c.label}</span>
              {c.sort && <SortIcon dir={sort?.key === c.key ? sort.dir : null} />}
            </button>
          </div>
        ))}
      </div>
      {sorted.length === 0 && <p className="m-0 px-3 py-6 text-center text-[14px] leading-[22px] text-gray-500">Nothing in this group.</p>}
      {sorted.map((row) => {
        const open = isOpen?.(row) ?? false
        const extra = open ? detail?.(row) : null
        return (
          <div key={rowKey(row)} className="border-b border-gray-200 last:border-b-0">
            <div className="grid min-h-[43px] items-center hover:bg-gray-50/70" style={{ gridTemplateColumns: template }}>
              {columns.map((c) => (
                <div key={c.key} className={cx('flex min-w-0 items-center px-3 py-1.5 text-[14px] leading-[22px]', c.align === 'right' && 'justify-end text-right')}>
                  {c.cell(row)}
                </div>
              ))}
            </div>
            {extra}
          </div>
        )
      })}
     </div>
    </div>
  )
}

/** Number cell in the canvas style: a link when there is something behind it, grey when it is zero. */
export function NumCell({ value, onClick, strong }: { value: number; onClick?: () => void; strong?: boolean }) {
  const text = value.toLocaleString('en-US')
  if (!value || !onClick) return <span className="text-gray-500">{text}</span>
  return (
    <button type="button" onClick={onClick} className={cx('cursor-pointer border-0 bg-transparent p-0 text-primary-600 hover:underline', strong && 'font-medium')}>
      {text}
    </button>
  )
}

export function Chevron({ open }: { open: boolean }) {
  return open ? <ChevronDown size={16} strokeWidth={1.5} className="shrink-0 text-gray-600" aria-hidden /> : <ChevronRight size={16} strokeWidth={1.5} className="shrink-0 text-gray-600" aria-hidden />
}

/* ---------- score tabs ---------- */

const TABS: { id: ScoreTab; label: string; band?: Band }[] = [
  { id: 'all', label: 'All' },
  { id: 'low', label: '79 or below', band: 'low' },
  { id: 'mid', label: '80–89', band: 'mid' },
  { id: 'high', label: '90 or above', band: 'high' },
  { id: 'none', label: 'No data', band: 'none' },
]

export function ScoreTabs({ counts, total, active, onChange, right, compact }: { counts: Record<Band, number>; total: number; active: ScoreTab; onChange: (t: ScoreTab) => void; right?: ReactNode; compact?: boolean }) {
  return (
    <div className={cx('flex items-center justify-between', compact ? 'py-3' : 'py-4')}>
      <div role="tablist" aria-label="Score" className="flex items-center gap-2">
        {TABS.map((t) => {
          const n = t.band ? counts[t.band] : total
          const on = active === t.id
          const pill = on ? 'bg-white text-primary-700' : t.band === 'low' && n > 0 ? 'bg-danger-50 text-danger-700' : n === 0 ? 'bg-gray-100 text-gray-600' : 'bg-gray-200 text-gray-700'
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={on}
              type="button"
              onClick={() => onChange(t.id)}
              className={cx('flex h-9 cursor-pointer items-center gap-2 rounded-lg border-0 px-3 py-1 text-[14px] leading-[22px] font-medium', on ? 'bg-primary-50 text-primary-700' : cx('bg-transparent hover:bg-gray-50', n === 0 && t.band ? 'text-gray-500' : 'text-gray-600'))}
            >
              {t.label}
              <span className={cx('inline-flex h-5 items-center rounded px-2 text-[12px] leading-[18px] font-semibold', pill)}>{n}</span>
            </button>
          )
        })}
      </div>
      {right}
    </div>
  )
}

export const inTab = (score: number | null, tab: ScoreTab) => (tab === 'all' ? true : tab === 'below90' ? score !== null && score < 90 : bandOf(score) === tab)

export function GroupBy({ value, onChange }: { value: 'site' | 'type'; onChange: (v: 'site' | 'type') => void }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[14px] leading-[22px] text-gray-600">Group by</span>
      <div role="radiogroup" aria-label="Group by" className="flex gap-1 rounded-lg bg-gray-100 p-1">
        {(
          [
            ['site', 'Site'],
            ['type', 'Instrument type'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            role="radio"
            aria-checked={value === id}
            type="button"
            onClick={() => onChange(id)}
            className={cx('h-7 cursor-pointer rounded px-3 text-[14px] leading-[22px] font-medium', value === id ? 'border border-gray-200 bg-white text-gray-950' : 'border border-transparent bg-transparent text-gray-600 hover:text-gray-950')}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}
