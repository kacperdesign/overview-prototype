import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { cx } from './ui'

export function TrendArrow({ down }: { down?: boolean }) {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden style={{ transform: down ? 'rotate(90deg)' : undefined }} className="shrink-0">
      <path d="M3.36546 30L0 26.6375L21.8307 4.8296H10.0202V0H30V19.9896H25.1962V8.19161L3.36546 30Z" fill="#364153" />
    </svg>
  )
}

interface CardProps {
  eyebrow: string
  value: ReactNode
  suffix?: string
  caption: ReactNode
  tone?: 'default' | 'danger'
  arrow?: boolean
  onClick?: () => void
  className?: string
}

/** One KPI card. With `onClick` it is a button: the cards the canvas draws with an arrow (or that say "Opens…") go somewhere. */
export function KpiCard({ eyebrow, value, suffix, caption, tone = 'default', arrow, onClick, className }: CardProps) {
  const body = (
    <>
      <div className="flex flex-col gap-1">
        <div className="flex items-start justify-between">
          <span className="eyebrow">{eyebrow}</span>
          {arrow && <ArrowRight size={20} strokeWidth={1.5} className="text-gray-700" aria-hidden />}
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className={cx('font-heading text-[30px] leading-8 font-semibold', tone === 'danger' ? 'text-danger-700' : 'text-gray-700')}>{value}</span>
          {suffix && <span className="text-[12px] leading-[18px] text-gray-400">{suffix}</span>}
        </div>
      </div>
      <p className="m-0 text-[10px] leading-4 whitespace-pre-wrap text-gray-600">{caption}</p>
    </>
  )
  const base = cx('card-grad flex h-[134px] flex-col gap-3 rounded-xl p-4 text-left', className)
  return onClick ? (
    <button type="button" onClick={onClick} className={cx(base, 'cursor-pointer border-solid hover:[--card-bg:var(--color-primary-50)]')}>
      {body}
    </button>
  ) : (
    <div className={base}>{body}</div>
  )
}

export function EngagementCard({ value, onClick, caption }: { value: number; onClick: () => void; caption: string }) {
  const down = value < 0
  return (
    <button type="button" onClick={onClick} className="card-grad flex h-[134px] cursor-pointer flex-col gap-3 rounded-xl p-4 text-left hover:[--card-bg:var(--color-primary-50)]">
      <div className="flex flex-col gap-1">
        <div className="flex items-start justify-between">
          <span className="eyebrow">Engagement</span>
          <ArrowRight size={20} strokeWidth={1.5} className="text-gray-700" aria-hidden />
        </div>
        <div className="flex items-center gap-3">
          <TrendArrow down={down} />
          <span
            className={cx(
              'inline-flex h-6 items-center rounded-full border px-2 text-[12px] leading-[18px] font-medium',
              down ? 'border-danger-200 bg-danger-50 text-danger-700' : 'border-success-200 bg-success-50 text-success-700',
            )}
          >
            {`${Math.abs(value).toFixed(1)}%`}
          </span>
        </div>
      </div>
      <p className="m-0 text-[10px] leading-4 text-gray-600">{caption}</p>
    </button>
  )
}

/** The big gradient card: a headline number, the four score bands and two "look here next" links. */
export function HeroLink({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex h-9 w-full cursor-pointer items-center justify-between rounded-lg border-0 bg-white/80 px-3 py-2 text-left text-[12px] leading-[18px] text-gray-700 hover:bg-white">
      {children}
      <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
    </button>
  )
}

export function BandChip({ dot, count, label, onClick }: { dot: string; count: number; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex h-8 w-[129px] cursor-pointer items-center gap-2 rounded-lg border-0 bg-white/80 px-2 py-1 text-left text-gray-800 hover:bg-white">
      <span className={cx('size-3 shrink-0 rounded-full', dot)} />
      <span className="font-heading text-[16px] leading-6 font-semibold">{count}</span>
      <span className="text-[10px] leading-4">{label}</span>
    </button>
  )
}

export function Hero({ children, fill }: { children: ReactNode; fill?: boolean }) {
  return <div className={cx('hero-grad flex h-[280px] flex-col justify-between rounded-xl p-4', fill ? 'min-w-0' : 'w-[400px] shrink-0')}>{children}</div>
}
