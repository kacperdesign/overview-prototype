import { useState, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { bandOf, type Band, type ScoreTab } from '../data/model'
import { LinkButton, cx } from './ui'
import { ScoreTabs } from './DataTable'

export const countBands = (scores: (number | null)[]) => {
  const c: Record<Band, number> = { low: 0, mid: 0, high: 0, none: 0 }
  scores.forEach((s) => c[bandOf(s)]++)
  return c
}

/** Card with a title and a description, then tabs and a table (the "Departments", "Units", "Instruments", "Sites" blocks). */
export function SectionCard({ title, description, scores, children }: { title: string; description: string; scores: (number | null)[]; children: (tab: ScoreTab) => ReactNode }) {
  const [tab, setTab] = useState<ScoreTab>('all')
  return (
    <section className="rounded-xl border border-gray-200 bg-white pb-3">
      <div className="border-b border-gray-200 px-3 py-4">
        <h2 className="m-0 font-heading text-[16px] leading-6 font-semibold text-gray-950">{title}</h2>
        <p className="m-0 text-[14px] leading-[22px] text-gray-600">{description}</p>
      </div>
      <div className="px-3">
        <ScoreTabs compact counts={countBands(scores)} total={scores.length} active={tab} onChange={setTab} />
        {children(tab)}
      </div>
    </section>
  )
}

export function CardRow({ children, cols = 3 }: { children: ReactNode; cols?: 2 | 3 }) {
  return <div className={cx('mt-[27px] grid gap-3', cols === 3 ? 'grid-cols-3' : 'grid-cols-2')}>{children}</div>
}

export function Stack({ children }: { children: ReactNode }) {
  return <div className="mt-6 flex flex-col gap-6">{children}</div>
}

export const Redirect = () => <Navigate to="/overview" replace />

interface MiniCol {
  label: string
}

/** The small table inside an expanded instrument row. */
export function MiniTable<T>({ cols, template, rows, cells }: { cols: MiniCol[]; template: string; rows: T[]; cells: (r: T) => ReactNode[] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="grid border-b border-gray-200 bg-gray-50" style={{ gridTemplateColumns: template }}>
        {cols.map((c, i) => (
          <div key={c.label} className={cx('flex h-[41px] items-center px-3 text-[12px] leading-[18px] text-gray-600', i > 0 && 'border-l border-gray-200')}>
            {c.label}
          </div>
        ))}
      </div>
      {rows.map((r, ri) => (
        <div key={ri} className="grid min-h-[45px] items-center border-b border-gray-200 last:border-b-0" style={{ gridTemplateColumns: template }}>
          {cells(r).map((c, ci) => (
            <div key={ci} className="px-3 py-1.5 text-[14px] leading-[22px]">
              {c}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export function Detail({ caption, link, onLink, children }: { caption: string; link: string; onLink: () => void; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-t border-gray-200 px-3 pt-3 pb-4">
      <p className="m-0 text-[12px] leading-[18px] text-gray-600">
        {caption}{' '}
        <LinkButton onClick={onLink} className="text-[12px] leading-[18px] font-medium">
          {link}
        </LinkButton>
      </p>
      {children}
    </div>
  )
}
