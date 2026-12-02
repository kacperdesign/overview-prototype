import { useEffect, useRef, type ReactNode, type RefObject } from 'react'
import { ArrowDown, ArrowDownUp, ArrowUp } from 'lucide-react'
import { bandOf, type InstrumentStatus } from '../data/model'
import { pct } from '../lib/format'

export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ')

type Tone = 'danger' | 'warning' | 'success' | 'info' | 'gray'
const TONES: Record<Tone, string> = {
  danger: 'border-danger-200 bg-danger-50 text-danger-700',
  warning: 'border-warning-200 bg-warning-50 text-warning-700',
  success: 'border-success-200 bg-success-50 text-success-700',
  info: 'border-primary-200 bg-primary-50 text-primary-700',
  gray: 'border-gray-200 bg-gray-100 text-gray-700',
}

export function Pill({ tone, children, className }: { tone: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex h-6 items-center rounded-full border px-2 text-[12px] leading-[18px] font-medium whitespace-nowrap', TONES[tone], className)}>
      {children}
    </span>
  )
}

export function ScoreBadge({ score }: { score: number | null }) {
  const band = bandOf(score)
  if (band === 'none') return <Pill tone="gray">No data</Pill>
  return <Pill tone={band === 'low' ? 'danger' : band === 'mid' ? 'warning' : 'success'}>{pct(score!)}</Pill>
}

export function StatusBadge({ status }: { status: InstrumentStatus }) {
  return <Pill tone={status === 'Online' ? 'success' : status === 'Offline' ? 'danger' : 'warning'}>{status}</Pill>
}

/** Closes a popover on outside click or Escape. */
export function useDismiss(open: boolean, close: () => void, ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close()
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, close, ref])
}

/** Dark tooltip under its trigger (the canvas draws it for truncated names and the monthly report status). */
export function Tooltip({ text, children, align = 'left', width }: { text: string; children: ReactNode; align?: 'left' | 'right'; width?: number }) {
  return (
    <span className="group/tip relative inline-flex max-w-full">
      {children}
      <span
        role="tooltip"
        style={width ? { width } : undefined}
        className={cx(
          'pointer-events-none absolute top-[calc(100%+6px)] z-30 hidden rounded-lg bg-gray-950 px-3 py-1.5 text-[12px] leading-[18px] font-medium text-white group-hover/tip:block group-focus-within/tip:block',
          align === 'left' ? 'left-0 whitespace-nowrap' : 'right-0',
        )}
      >
        {text}
      </span>
    </span>
  )
}

export type SortDir = 'asc' | 'desc'
export function SortIcon({ dir }: { dir: SortDir | null }) {
  if (dir === 'asc') return <ArrowUp size={14} className="shrink-0 text-gray-800" aria-hidden />
  if (dir === 'desc') return <ArrowDown size={14} className="shrink-0 text-gray-800" aria-hidden />
  return <ArrowDownUp size={14} className="shrink-0 text-gray-400" aria-hidden />
}

export function LinkButton({ children, onClick, className, title }: { children: ReactNode; onClick?: () => void; className?: string; title?: string }) {
  return (
    <button type="button" onClick={onClick} title={title} className={cx('cursor-pointer border-0 bg-transparent p-0 text-left text-primary-600 hover:underline', className)}>
      {children}
    </button>
  )
}

/** Small helper to run something once after the first render (used to scroll to the table). */
export function useLatest<T>(value: T) {
  const ref = useRef(value)
  ref.current = value
  return ref
}
