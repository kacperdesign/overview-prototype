import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { LIVE_SITES, SITES } from '../data/sites'
import { TYPES } from '../data/types'
import { shortDate } from '../lib/format'

export type PresetId = 'current' | 'p30' | 'p60' | 'p90' | 'custom'
// "Today" in the prototype is Oct 31, 2026, as on the canvas.
export const PRESETS: { id: Exclude<PresetId, 'custom'>; label: string; from: string; to: string }[] = [
  { id: 'current', label: 'Current month', from: '2026-10-01', to: '2026-10-31' },
  { id: 'p30', label: 'Past 30 days', from: '2026-10-02', to: '2026-10-31' },
  { id: 'p60', label: 'Past 60 days', from: '2026-09-02', to: '2026-10-31' },
  { id: 'p90', label: 'Past 90 days', from: '2026-08-03', to: '2026-10-31' },
]

interface FilterState {
  preset: PresetId
  from: string
  to: string
  applied: boolean
  siteIds: Set<string>
  hideNotLive: boolean
  typeIds: Set<string>
}

interface Ctx extends FilterState {
  rangeLabel: string
  presetLabel: string
  choosePreset: (id: Exclude<PresetId, 'custom'>) => void
  setCustomRange: (from: string, to: string) => void
  chooseCustom: () => void
  apply: () => void
  applySites: (ids: Set<string>, hideNotLive: boolean) => void
  applyTypes: (ids: Set<string>) => void
  clearSites: () => void
  clearTypes: () => void
  sitesIsAll: boolean
  typesIsAll: boolean
}

const FiltersContext = createContext<Ctx | null>(null)

const allSiteIds = () => new Set(LIVE_SITES.map((s) => s.id))
const allTypeIds = () => new Set(TYPES.map((t) => t.id))

export function FiltersProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<FilterState>({
    preset: 'custom',
    from: '2026-10-01',
    to: '2026-10-31',
    applied: true,
    siteIds: allSiteIds(),
    hideNotLive: true,
    typeIds: allTypeIds(),
  })

  const choosePreset = useCallback((id: Exclude<PresetId, 'custom'>) => {
    const p = PRESETS.find((x) => x.id === id)!
    setS((o) => ({ ...o, preset: id, from: p.from, to: p.to, applied: true }))
  }, [])
  const setCustomRange = useCallback((from: string, to: string) => setS((o) => ({ ...o, preset: 'custom', from, to, applied: false })), [])
  const chooseCustom = useCallback(() => setS((o) => ({ ...o, preset: 'custom' })), [])
  const apply = useCallback(() => setS((o) => ({ ...o, applied: true })), [])
  const applySites = useCallback((ids: Set<string>, hideNotLive: boolean) => setS((o) => ({ ...o, siteIds: ids, hideNotLive })), [])
  const applyTypes = useCallback((ids: Set<string>) => setS((o) => ({ ...o, typeIds: ids })), [])
  const clearSites = useCallback(() => setS((o) => ({ ...o, siteIds: allSiteIds(), hideNotLive: true })), [])
  const clearTypes = useCallback(() => setS((o) => ({ ...o, typeIds: allTypeIds() })), [])

  const value = useMemo<Ctx>(() => {
    const sitesIsAll = s.hideNotLive && s.siteIds.size === LIVE_SITES.length && LIVE_SITES.every((x) => s.siteIds.has(x.id))
    return {
      ...s,
      rangeLabel: `${shortDate(s.from)} – ${shortDate(s.to)}`,
      presetLabel: s.preset === 'custom' ? 'Custom range' : PRESETS.find((p) => p.id === s.preset)!.label,
      choosePreset,
      setCustomRange,
      chooseCustom,
      apply,
      applySites,
      applyTypes,
      clearSites,
      clearTypes,
      sitesIsAll,
      typesIsAll: s.typeIds.size === TYPES.length,
    }
  }, [s, choosePreset, setCustomRange, chooseCustom, apply, applySites, applyTypes, clearSites, clearTypes])

  return <FiltersContext.Provider value={value}>{children}</FiltersContext.Provider>
}

export function useFilters() {
  const c = useContext(FiltersContext)
  if (!c) throw new Error('FiltersProvider missing')
  return c
}

export const selectedSites = (ids: Set<string>) => SITES.filter((x) => ids.has(x.id))
export const selectedTypes = (ids: Set<string>) => TYPES.filter((t) => ids.has(t.id))
