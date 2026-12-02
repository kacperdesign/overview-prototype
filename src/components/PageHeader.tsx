import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, Download, FileText, Table } from 'lucide-react'
import { useToast } from '../state/toast'
import { Pill, cx, useDismiss } from './ui'

export interface Crumb {
  label: string
  to?: string
}

function ExportMenu({ filename }: { filename: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const toast = useToast()
  useDismiss(open, () => setOpen(false), ref)
  const run = (kind: 'Excel' | 'PDF', ext: string) => {
    setOpen(false)
    toast(`Export to ${kind} started: ${filename}.${ext}`)
  }
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cx(
          'flex h-9 items-center gap-2 rounded-lg border bg-white px-4 text-[14px] leading-[22px] font-medium text-gray-600 hover:bg-gray-50',
          open ? 'border-primary-600 ring-[3px] ring-primary-200' : 'border-gray-200',
        )}
      >
        <Download size={16} strokeWidth={1.5} aria-hidden />
        Export
        <ChevronDown size={16} strokeWidth={1.5} aria-hidden />
      </button>
      {open && (
        <div role="menu" className="absolute top-[calc(100%+4px)] right-0 z-30 w-[176px] rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
          {(
            [
              ['Excel', 'xlsx', Table],
              ['PDF', 'pdf', FileText],
            ] as const
          ).map(([kind, ext, Icon]) => (
            <button key={kind} role="menuitem" type="button" onClick={() => run(kind, ext)} className="flex h-[34px] w-full items-center gap-2 rounded border-0 bg-transparent px-2 text-left text-[14px] leading-[22px] text-gray-950 hover:bg-gray-100">
              <Icon size={16} strokeWidth={1.5} className="text-gray-600" aria-hidden />
              {`Export to ${kind}`}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function PageHeader({ title, viewBy, crumbs }: { title: string; viewBy?: 'Site' | 'Instrument type'; crumbs?: Crumb[] }) {
  return (
    <header>
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <h1 className="m-0 font-heading text-[30px] leading-9 font-semibold text-gray-950">{title}</h1>
          {viewBy && <Pill tone="info">{`View by: ${viewBy}`}</Pill>}
        </div>
        <ExportMenu filename={title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')} />
      </div>
      {crumbs && (
        <nav aria-label="Breadcrumb" className="mt-[15px] flex items-center gap-2 text-[12px] leading-[18px] font-medium">
          {crumbs.map((c, i) => (
            <span key={c.label} className="flex items-center gap-2">
              {i > 0 && <span className="font-normal text-gray-400">/</span>}
              {c.to ? (
                <Link to={c.to} className="text-primary-600 no-underline hover:underline">
                  {c.label}
                </Link>
              ) : (
                <span aria-current="page" className="text-gray-700">
                  {c.label}
                </span>
              )}
            </span>
          ))}
        </nav>
      )}
    </header>
  )
}
