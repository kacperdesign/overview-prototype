// Opens every popover and hovers every tooltip on every route and reports any that is clipped or covered.
import { chromium } from 'playwright'
const BASE = process.env.BASE || 'http://127.0.0.1:5199/'
const ROUTES = ['#/overview', '#/overview/types', '#/overview/sites/eastgate-clinical-laboratory', '#/overview/sites/eastgate-clinical-laboratory/d1', '#/overview/sites/eastgate-clinical-laboratory/d1/u1-1', '#/overview/sites/lakeshore-diagnostics', '#/overview/types/au-700', '#/overview/types/au-700/site-north']
const b = await chromium.launch({ channel: 'chrome', args: ['--no-proxy-server'] })
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
const bad = []
let checked = 0
const audit = (label) => p.evaluate((label) => {
  const out = []
  document.querySelectorAll('[role=tooltip],[role=listbox],[role=menu],[role=dialog],[role=grid]:not(table)').forEach((el) => {
    const r = el.getBoundingClientRect()
    if (!r.width || !r.height) return
    const pts = [[0.1, 0.2], [0.9, 0.2], [0.1, 0.8], [0.9, 0.8], [0.5, 0.5]]
    const covered = pts.filter(([x, y]) => {
      const px = r.left + r.width * x, py = r.top + r.height * y
      if (px < 0 || py < 0 || px > innerWidth || py > innerHeight) return true
      const t = document.elementFromPoint(px, py)
      return !(t && (el.contains(t) || t.contains(el) && t !== document.body && t !== document.documentElement && false))
    }).length
    if (covered) out.push(`${label}: ${el.getAttribute('role')} "${(el.textContent || '').slice(0, 40)}" covered/clipped at ${covered}/5 points`)
  })
  return out
}, label)
for (const r of ROUTES) {
  await p.goto(BASE + r); await p.reload(); await p.waitForTimeout(300)
  // popovers
  const n = await p.locator('[aria-haspopup],[aria-expanded]').count()
  for (let i = 0; i < n; i++) {
    const el = p.locator('[aria-haspopup],[aria-expanded]').nth(i)
    if (!(await el.isVisible())) continue
    await el.click({ timeout: 1500 }).catch(() => {})
    await p.waitForTimeout(80); checked++
    bad.push(...(await audit(`${r} popover#${i}`)))
    await p.keyboard.press('Escape'); await p.mouse.click(5, 5).catch(() => {})
  }
  // tooltips: hover every button/link inside table cells, and every element with a title
  const cells = p.locator('table button, table a, [role=grid] button, [role=grid] a')
  const m = await cells.count()
  for (let i = 0; i < Math.min(m, 120); i++) {
    const el = cells.nth(i)
    if (!(await el.isVisible())) continue
    await el.scrollIntoViewIfNeeded().catch(() => {})
    await el.hover({ timeout: 1000 }).catch(() => {})
    await p.waitForTimeout(40)
    const res = await audit(`${r} hover#${i}`)
    if (await p.locator('[role=tooltip]').count()) checked++
    bad.push(...res)
  }
}
console.log(`overlays checked: ${checked}, problems: ${bad.length}`)
bad.slice(0, 20).forEach((x) => console.log(' -', x))
await b.close()
