import { useMemo, useRef, useState, type ReactNode } from 'react'
import { Calendar as CalendarIcon, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ListFilter, MapPin, Pipette, Search } from 'lucide-react'
import { LIVE_SITES, SITES } from '../data/sites'
import { TYPES } from '../data/types'
import { daysInMonth, longDate, monthName, parseISO, toISO } from '../lib/format'
import { PRESETS, selectedSites, selectedTypes, useFilters } from '../state/filters'
import { LinkButton, cx, useDismiss } from './ui'

const triggerBase = 'flex h-9 items-center gap-2 rounded-lg border px-3 text-[14px] leading-[22px] font-medium text-gray-950'
const ring = 'border-primary-600 ring-[3px] ring-primary-200'

/* ---------- date range ---------- */

function Calendar({ value, onPick }: { value: string; onPick: (iso: string) => void }) {
  const init = parseISO(value)
  const [view, setView] = useState({ y: init.y, m: init.m })
  const first = new Date(view.y, view.m - 1, 1).getDay()
  const days = daysInMonth(view.y, view.m)
  const cells = [...Array<number | null>(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  const go = (delta: number) =>
    setView((v) => {
      const t = v.m - 1 + delta
      return { y: v.y + Math.floor(t / 12), m: (((t % 12) + 12) % 12) + 1 }
    })
  return (
    <div className="w-[260px] p-3">
      <div className="mb-2 flex items-center justify-between">
        <button type="button" aria-label="Previous month" onClick={() => go(-1)} className="flex size-8 items-center justify-center rounded-lg border-0 bg-transparent text-gray-600 hover:bg-gray-100">
          <ChevronLeft size={16} />
        </button>
        <span className="text-[14px] leading-[22px] font-semibold">
          {monthName(view.m)} {view.y}
        </span>
        <button type="button" aria-label="Next month" onClick={() => go(1)} className="flex size-8 items-center justify-center rounded-lg border-0 bg-transparent text-gray-600 hover:bg-gray-100">
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="grid grid-cols-7 text-center text-[12px] leading-[18px] text-gray-500">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <span key={d} className="py-1">
            {d}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 text-center">
        {cells.map((d, i) => {
          if (d === null) return <span key={`e${i}`} />
          const iso = toISO(view.y, view.m, d)
          const selected = iso === value
          return (
            <button
              key={iso}
              type="button"
              onClick={() => onPick(iso)}
              className={cx('mx-auto my-0.5 size-8 rounded-lg border-0 text-[14px] leading-[22px]', selected ? 'bg-primary-600 font-medium text-white' : 'bg-transparent text-gray-950 hover:bg-gray-100')}
            >
              {d}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function DateField({ label, value, onPick }: { label: 'From' | 'To'; value: string; onPick: (iso: string) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useDismiss(open, () => setOpen(false), ref)
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={cx(triggerBase, 'justify-between bg-white font-normal', 'whitespace-nowrap', label === 'From' ? 'min-w-[180px]' : 'min-w-[162px]', open ? ring : 'border-gray-200 hover:bg-gray-50')}>
        <span className="text-gray-600">{label}</span>
        <span className="font-medium">{longDate(value)}</span>
        <CalendarIcon size={16} strokeWidth={1.5} className="text-gray-600" aria-hidden />
      </button>
      {open && (
        <div role="dialog" aria-label={`${label} date`} className="absolute top-[calc(100%+6px)] left-0 z-30 rounded-xl border border-gray-200 bg-white shadow-lg">
          <Calendar
            value={value}
            onPick={(iso) => {
              onPick(iso)
              setOpen(false)
            }}
          />
        </div>
      )}
    </div>
  )
}

function PresetMenu() {
  const f = useFilters()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useDismiss(open, () => setOpen(false), ref)
  const range = (from: string, to: string) => {
    const a = parseISO(from)
    const b = parseISO(to)
    return a.m === b.m ? `${monthName(a.m)} ${a.d} – ${b.d}` : `${monthName(a.m)} ${a.d} – ${monthName(b.m)} ${b.d}`
  }
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={cx(triggerBase, 'w-[168px] justify-between bg-white', open ? ring : 'border-gray-200 hover:bg-gray-50')}>
        <CalendarIcon size={16} strokeWidth={1.5} className="text-gray-600" aria-hidden />
        <span className="flex-1 text-left whitespace-nowrap">{f.presetLabel}</span>
        {open ? <ChevronUp size={16} strokeWidth={1.5} aria-hidden /> : <ChevronDown size={16} strokeWidth={1.5} aria-hidden />}
      </button>
      {open && (
        <div role="listbox" className="absolute top-[calc(100%+6px)] left-0 z-30 w-[280px] rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              role="option"
              aria-selected={f.preset === p.id}
              type="button"
              onClick={() => {
                f.choosePreset(p.id)
                setOpen(false)
              }}
              className="flex h-9 w-full items-center gap-2.5 rounded-lg border-0 bg-transparent px-2.5 text-left text-[14px] leading-[22px] hover:bg-gray-50"
            >
              <span className="flex size-4 shrink-0 items-center justify-center">{f.preset === p.id && <Check size={16} strokeWidth={1.5} className="text-gray-700" />}</span>
              <span className="flex-1">{p.label}</span>
              <span className="text-[12px] leading-[18px] text-gray-500">{range(p.from, p.to)}</span>
            </button>
          ))}
          <div className="mx-1 my-1.5 h-px bg-gray-200" />
          <button
            role="option"
            aria-selected={f.preset === 'custom'}
            type="button"
            onClick={() => {
              f.chooseCustom()
              setOpen(false)
            }}
            className={cx('flex h-9 w-full items-center gap-2.5 rounded-lg border-0 px-2.5 text-left text-[14px] leading-[22px]', f.preset === 'custom' ? 'bg-primary-50 font-semibold text-gray-700' : 'bg-transparent hover:bg-gray-50')}
          >
            <span className="flex size-4 shrink-0 items-center justify-center">{f.preset === 'custom' && <Check size={16} strokeWidth={1.5} className="text-gray-700" />}</span>
            Custom range
          </button>
        </div>
      )}
    </div>
  )
}

function RangeControls() {
  const f = useFilters()
  const custom = f.preset === 'custom'
  return (
    <div className="flex items-center gap-3">
      <PresetMenu />
      {custom ? (
        <>
          <DateField label="From" value={f.from} onPick={(iso) => f.setCustomRange(iso, iso > f.to ? iso : f.to)} />
          <DateField label="To" value={f.to} onPick={(iso) => f.setCustomRange(iso < f.from ? iso : f.from, iso)} />
          <button
            type="button"
            disabled={f.applied}
            onClick={f.apply}
            className={cx('h-9 min-w-[83px] rounded-lg border-0 bg-primary-600 px-4 text-[14px] leading-[22px] font-medium text-white', f.applied ? 'cursor-default opacity-50' : 'cursor-pointer hover:bg-primary-700')}
          >
            {f.applied ? 'Applied' : 'Apply'}
          </button>
        </>
      ) : (
        <span className="text-[14px] leading-[22px] text-gray-600" aria-live="polite">
          Showing <span className="font-medium text-gray-950">{`${f.rangeLabel}, ${f.to.slice(0, 4)}`}</span>
        </span>
      )}
    </div>
  )
}

/* ---------- multi-select popover (sites, instrument types) ---------- */

interface Item {
  id: string
  name: string
}

function Box({ checked, disabled }: { checked: boolean; disabled?: boolean }) {
  return (
    <span
      className={cx(
        'flex size-4 shrink-0 items-center justify-center rounded border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-500',
        disabled ? 'border-gray-300 bg-gray-100' : checked ? 'border-primary-600 bg-primary-600' : 'border-gray-400 bg-white',
      )}
    >
      {checked && !disabled && <Check size={12} strokeWidth={3} className="text-white" aria-hidden />}
    </span>
  )
}

function Row({ label, checked, disabled, onChange, right, roomy }: { label: string; checked: boolean; disabled?: boolean; onChange: () => void; right?: ReactNode; roomy?: boolean }) {
  return (
    <label className={cx('flex items-center gap-2 text-[14px] leading-[22px]', roomy ? 'min-h-[34px] rounded px-2' : 'min-h-8', disabled ? 'cursor-default text-gray-400' : cx('cursor-pointer text-gray-950', roomy ? 'hover:bg-gray-100' : 'hover:bg-gray-50'))}>
      <input type="checkbox" className="peer sr-only" checked={checked} disabled={disabled} onChange={onChange} />
      <Box checked={checked} disabled={disabled} />
      <span className="flex-1">{label}</span>
      {right}
    </label>
  )
}

interface PanelProps {
  kind: 'sites' | 'types'
  items: Item[]
  notLive?: Item[]
  selected: Set<string>
  hideNotLive?: boolean
  total: number
  onApply: (ids: Set<string>, hideNotLive: boolean) => void
  onClose: () => void
}

function Panel({ kind, items, notLive = [], selected, hideNotLive = true, total, onApply, onClose }: PanelProps) {
  const [draft, setDraft] = useState(() => new Set(selected))
  const [hide, setHide] = useState(hideNotLive)
  const [q, setQ] = useState('')
  const placeholder = kind === 'sites' ? 'Search sites' : 'Search instrument types'
  const pool = useMemo(() => (kind === 'sites' && !hide ? [...items, ...notLive] : items), [kind, hide, items, notLive])
  const visible = pool.filter((i) => i.name.toLowerCase().includes(q.trim().toLowerCase()))
  const toggle = (id: string) =>
    setDraft((d) => {
      const n = new Set(d)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  const count = [...draft].filter((id) => pool.some((p) => p.id === id)).length
  const selectAll = () => setDraft((d) => new Set([...d, ...visible.map((v) => v.id)]))
  return (
    <div className={cx('absolute top-[calc(100%+6px)] right-0 z-30 rounded-xl border border-gray-200 bg-white shadow-lg', kind === 'sites' ? 'w-[360px]' : 'w-[336px]')}>
      <div className={kind === 'sites' ? 'px-3 pt-3' : 'p-[5px] pb-0'}>
        <label className="flex h-9 items-center gap-2 rounded-lg border border-gray-200 px-3 focus-within:border-primary-600">
          <Search size={16} strokeWidth={1.5} className="text-gray-600" aria-hidden />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="w-full border-0 bg-transparent text-[14px] leading-[22px] outline-none placeholder:text-gray-500" />
        </label>
      </div>
      <div className={cx('flex items-center justify-between py-2', kind === 'sites' ? 'px-3 text-[14px] leading-[22px]' : 'px-2 text-[12px] leading-[18px]')}>
        <span className={cx('flex font-medium', kind === 'sites' ? 'gap-4' : 'gap-3')}>
          <LinkButton onClick={selectAll} className="font-medium text-primary-700">
            Select all
          </LinkButton>
          <LinkButton onClick={() => setDraft(new Set())} className="font-medium text-primary-700">
            Clear
          </LinkButton>
        </span>
        <span className="text-gray-600">{kind === 'sites' ? `${count} of ${total} selected` : `${count} selected`}</span>
      </div>
      {kind === 'sites' && (
        <label className="flex cursor-pointer flex-col gap-0.5 border-y border-gray-200 bg-gray-50 px-3 py-2.5">
          <span className="flex items-center gap-2 text-[14px] leading-[22px] font-medium">
            <input type="checkbox" className="peer sr-only" checked={hide} onChange={() => setHide((h) => !h)} />
            <Box checked={hide} />
            Hide sites not live yet
          </span>
          <span className="pl-6 text-[12px] leading-[18px] text-gray-600">
            {notLive.length} sites aren’t live yet. {hide ? 'Uncheck to include them.' : 'Check to hide them.'}
          </span>
        </label>
      )}
      <div role="group" aria-label={placeholder} className={cx('thin-scroll overflow-y-auto', kind === 'sites' ? 'max-h-[min(260px,max(96px,calc(100vh-828px)))] px-3 py-1' : 'max-h-[177px] px-1.5 pt-1')}>
        {visible.length === 0 && <p className="m-0 py-3 text-[14px] leading-[22px] text-gray-500">No matches</p>}
        {visible.map((i) => (
          <Row key={i.id} roomy={kind === 'types'} label={i.name} checked={draft.has(i.id)} onChange={() => toggle(i.id)} disabled={kind === 'sites' && notLive.some((n) => n.id === i.id) && hide} />
        ))}
      </div>
      {kind === 'sites' && hide && notLive.length > 0 && (
        <div className="border-t border-gray-200 px-1.5 pt-1.5 pb-1">
          <div className="px-1.5 py-0.5 text-[12px] leading-[18px] font-semibold text-gray-500">{`Not live yet (${notLive.length})`}</div>
          <div className="thin-scroll max-h-9 overflow-y-auto">
          {notLive.map((n) => (
            <div key={n.id} className="px-1.5">
              <Row label={n.name} checked={false} disabled onChange={() => {}} right={<span className="rounded-full border border-gray-200 bg-gray-50 px-2 text-[12px] leading-5 text-gray-600">Not live</span>} />
            </div>
          ))}
          </div>
        </div>
      )}
      <div className={cx('flex justify-end gap-2 border-t border-gray-200 p-3', kind === 'types' && 'mt-1.5')}>
        <button type="button" onClick={onClose} className="h-9 cursor-pointer rounded-lg border border-gray-200 bg-white px-4 text-[14px] leading-[22px] font-medium hover:bg-gray-50">
          Cancel
        </button>
        <button
          type="button"
          disabled={count === 0}
          onClick={() => {
            onApply(new Set([...draft].filter((id) => pool.some((p) => p.id === id))), hide)
            onClose()
          }}
          className="h-9 cursor-pointer rounded-lg border-0 bg-primary-600 px-4 text-[14px] leading-[22px] font-medium text-white hover:bg-primary-700 disabled:cursor-default disabled:opacity-50"
        >
          Apply
        </button>
      </div>
    </div>
  )
}

function MultiSelect({ kind, chip, ...panel }: Omit<PanelProps, 'onClose'> & { chip?: boolean; label: string; active: boolean; icon: 'pin' | 'pipette' }) {
  const { label, active, icon, ...rest } = panel as typeof panel & { label: string; active: boolean; icon: 'pin' | 'pipette' }
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useDismiss(open, () => setOpen(false), ref)
  const Icon = chip && active ? ListFilter : icon === 'pin' ? MapPin : Pipette
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cx(triggerBase, open ? ring : active ? 'border-primary-200 bg-primary-50' : 'border-gray-200 bg-white hover:bg-gray-50', chip && active && 'font-normal text-gray-700')}
      >
        <Icon size={16} strokeWidth={1.5} className="text-gray-600" aria-hidden />
        {label}
        {!(chip && active) && (open ? <ChevronUp size={16} strokeWidth={1.5} aria-hidden /> : <ChevronDown size={16} strokeWidth={1.5} aria-hidden />)}
      </button>
      {open && <Panel kind={kind} {...rest} onClose={() => setOpen(false)} />}
    </div>
  )
}

export function SitesFilter({ chip }: { chip?: boolean }) {
  const f = useFilters()
  const total = f.hideNotLive ? LIVE_SITES.length : SITES.length
  const n = f.siteIds.size
  const label = f.sitesIsAll ? `Live sites (${LIVE_SITES.length})` : !f.hideNotLive && n === SITES.length ? `All sites (${SITES.length})` : `${n} of ${total} sites`
  return (
    <MultiSelect
      kind="sites"
      chip={chip}
      icon="pin"
      label={label}
      active={!f.sitesIsAll}
      items={LIVE_SITES.map((s) => ({ id: s.id, name: s.name }))}
      notLive={SITES.filter((s) => !s.live).map((s) => ({ id: s.id, name: s.name }))}
      selected={f.siteIds}
      hideNotLive={f.hideNotLive}
      total={total}
      onApply={f.applySites}
    />
  )
}

export function TypesFilter({ chip }: { chip?: boolean }) {
  const f = useFilters()
  const items = useMemo(() => [...TYPES].sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase())).map((t) => ({ id: t.id, name: t.name })), [])
  return (
    <MultiSelect
      kind="types"
      chip={chip}
      icon="pipette"
      label={f.typesIsAll ? `All instrument types (${TYPES.length})` : `${f.typeIds.size} of ${TYPES.length} instrument types`}
      active={!f.typesIsAll}
      items={items}
      selected={f.typeIds}
      total={TYPES.length}
      onApply={(ids) => f.applyTypes(ids)}
    />
  )
}

export function FilterBar({ sites, types, chip }: { sites?: boolean; types?: boolean; chip?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-3">
      <RangeControls />
      <div className="flex items-center gap-3">
        {sites && <SitesFilter chip={chip} />}
        {types && <TypesFilter chip={chip} />}
      </div>
    </div>
  )
}

/** "Showing 6 of 46 sites…" strip under the filter bar. */
export function FilterBanner({ text, onClear }: { text: string; onClear: () => void }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-primary-200 bg-primary-50 px-4 py-3">
      <span className="flex items-center gap-2 text-[14px] leading-[22px] text-gray-700">
        <ListFilter size={16} strokeWidth={1.5} className="text-gray-600" aria-hidden />
        {text}
      </span>
      <button type="button" onClick={onClear} className="h-9 cursor-pointer rounded-lg border border-gray-200 bg-white px-4 text-[14px] leading-[22px] font-medium hover:bg-gray-50">
        Clear filter
      </button>
    </div>
  )
}

export { selectedSites, selectedTypes }
