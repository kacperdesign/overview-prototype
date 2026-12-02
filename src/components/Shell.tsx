import { useState, type ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { File, LayoutGrid, LogOut, Monitor, PanelRightClose, PanelRightOpen, Pipette, Settings, SquareCheckBig, type LucideIcon } from 'lucide-react'
import { Logo } from './Logo'
import { useToast } from '../state/toast'
import { cx } from './ui'

const NAV: { label: string; icon: LucideIcon; to?: string }[] = [
  { label: 'Dashboard', icon: Monitor },
  { label: 'Overview', icon: LayoutGrid, to: '/overview' },
  { label: 'Tasks', icon: SquareCheckBig },
  { label: 'Reports', icon: File },
  { label: 'Instruments', icon: Pipette },
  { label: 'Admin', icon: Settings },
]

export function Shell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const toast = useToast()
  return (
    <div className="min-h-screen bg-gray-50">
      <aside
        className={cx(
          'fixed top-2 bottom-2 left-2 z-20 flex flex-col justify-between rounded-xl border border-gray-200 bg-white px-2 pt-4 pb-0',
          collapsed ? 'w-[64px]' : 'w-[224px]',
        )}
      >
        <div className="flex flex-col gap-4">
          <div className={cx('group flex h-9 items-center', collapsed ? 'justify-center' : 'justify-between pr-2 pl-1')}>
            <div className="flex items-center gap-2">
              {collapsed ? (
                <button
                  type="button"
                  aria-label="Expand sidebar"
                  onClick={() => setCollapsed(false)}
                  className="relative flex h-9 min-w-6 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-gray-950 hover:text-primary-600"
                >
                  <span className="flex group-hover:hidden group-focus-within:hidden"><Logo /></span>
                  <PanelRightClose size={16} strokeWidth={1.5} className="hidden group-hover:block group-focus-within:block" aria-hidden />
                </button>
              ) : (
                <>
                  <Logo />
                  <span className="font-heading text-[16px] leading-6 font-semibold text-gray-950">LabLogs</span>
                </>
              )}
            </div>
            {!collapsed && (
              <button
                type="button"
                aria-label="Collapse sidebar"
                onClick={() => setCollapsed(true)}
                className="flex size-5 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-gray-950 hover:text-primary-600"
              >
                <PanelRightOpen size={16} strokeWidth={1.5} />
              </button>
            )}
          </div>
          <nav className="flex flex-col gap-1" aria-label="Main">
            {NAV.map(({ label, icon: Icon, to }) => {
              const base = cx('flex h-9 items-center rounded-lg border-0 text-[14px] leading-[22px] text-gray-700 no-underline', collapsed ? 'justify-center px-0' : 'gap-3 px-3')
              const inner = (
                <>
                  <Icon size={16} strokeWidth={1.5} className="shrink-0" aria-hidden />
                  {!collapsed && <span>{label}</span>}
                </>
              )
              return to ? (
                <NavLink key={label} to={to} title={label} className={({ isActive }) => cx(base, isActive ? 'bg-primary-50 font-semibold' : 'bg-white font-medium hover:bg-gray-50')}>
                  {inner}
                </NavLink>
              ) : (
                <button
                  key={label}
                  type="button"
                  title={label}
                  onClick={() => toast(`${label} is not part of this prototype`)}
                  className={cx(base, 'cursor-pointer bg-white font-medium hover:bg-gray-50')}
                >
                  {inner}
                </button>
              )
            })}
          </nav>
        </div>
        <div className={cx('flex items-center border-t border-gray-200 pt-4 pr-3 pb-4 pl-1.5', collapsed ? 'flex-col gap-3 !px-0' : 'justify-between')}>
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-full bg-gray-200 text-[10px] leading-4 font-semibold tracking-[0.08em] text-gray-700 uppercase">DZ</div>
            {!collapsed && <span className="text-[12px] leading-[18px] text-gray-950">Dominik Ziarno</span>}
          </div>
          <button type="button" aria-label="Sign out" onClick={() => toast('Sign out is not part of this prototype')} className="flex border-0 bg-transparent p-0 text-gray-950 hover:text-primary-600">
            <LogOut size={16} strokeWidth={1.5} />
          </button>
        </div>
      </aside>
      <main className={cx('px-6 pt-8 pb-12', collapsed ? 'ml-[72px]' : 'ml-[232px]')}>{children}</main>
    </div>
  )
}
