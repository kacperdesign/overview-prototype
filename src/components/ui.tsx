import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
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

/**
 * Dark tooltip next to its trigger (the canvas draws it for truncated names and the monthly report status).
 * It is drawn in a portal with fixed position, so a table's rounded `overflow-hidden` frame cannot clip it;
 * it opens below the trigger and flips above when there is no room.
 */
export function Tooltip({ text, children, align = 'left', width }: { text: string; children: ReactNode; align?: 'left' | 'right'; width?: number }) {
  const trigger = useRef<HTMLSpanElement>(null)
  const tip = useRef<HTMLSpanElement>(null)
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)

  useLayoutEffect(() => {
    if (!open || !trigger.current || !tip.current) return setPos(null)
    const t = trigger.current.getBoundingClientRect()
    const w = tip.current.offsetWidth
    const h = tip.current.offsetHeight
    const left = Math.max(8, Math.min(align === 'left' ? t.left : t.right - w, window.innerWidth - w - 8))
    const below = t.bottom + 6
    const top = below + h > window.innerHeight - 8 ? Math.max(8, t.top - 6 - h) : below
    setPos({ top, left })
  }, [open, align, text])

  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [open])

  return (
    <span ref={trigger} className="inline-flex max-w-full" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}>
      {children}
      {open &&
        createPortal(
          <span
            ref={tip}
            role="tooltip"
            style={{ position: 'fixed', top: pos?.top ?? 0, left: pos?.left ?? 0, width, visibility: pos ? 'visible' : 'hidden' }}
            className={cx('pointer-events-none z-[100] rounded-lg bg-gray-950 px-3 py-1.5 text-[12px] leading-[18px] font-medium text-white', !width && 'whitespace-nowrap')}
          >
            {text}
          </span>,
          document.body,
        )}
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
