// Clicks every button and link on every screen, one at a time from a fresh load, and reports console errors,
// page errors and clicks that detach the page. A click that only opens a menu/toast/navigates is fine.
import { chromium } from 'playwright'
const BASE = process.env.BASE ?? 'http://127.0.0.1:5199/'
const browser = await chromium.launch({ channel: 'chrome', args: ['--no-proxy-server'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.setDefaultTimeout(4000)
const errors = []
page.on('pageerror', (e) => errors.push('pageerror: ' + e))
page.on('console', (m) => m.type() === 'error' && errors.push('console: ' + m.text()))

const ROUTES = [
  '#/overview', '#/overview/types',
  '#/overview/sites/eastgate-clinical-laboratory',
  '#/overview/sites/eastgate-clinical-laboratory/d1',
  '#/overview/sites/eastgate-clinical-laboratory/d1/u1-1',
  '#/overview/sites/lakeshore-diagnostics',
  '#/overview/types/au-700', '#/overview/types/au-700/site-north', '#/overview/types/cobas-liat',
]
let clicks = 0, dead = 0
for (const route of ROUTES) {
  await page.goto(BASE + route); await page.reload(); await page.waitForTimeout(500)
  const n = await page.locator('button:visible, a[href]:visible').count()
  for (let i = 0; i < n; i++) {
    await page.goto(BASE + route); await page.reload(); await page.waitForTimeout(250)
    const el = page.locator('button:visible, a[href]:visible').nth(i)
    const label = ((await el.innerText().catch(() => '')) || (await el.getAttribute('aria-label').catch(() => '')) || `#${i}`).replace(/\s+/g, ' ').slice(0, 40)
    const before = errors.length
    try { await el.click({ timeout: 2500 }); clicks++ } catch (e) { dead++; errors.push(`UNCLICKABLE ${route} [${label}] ${String(e).split('\n')[0]}`) }
    await page.waitForTimeout(80)
    if (errors.length > before) errors.push(`  ^ after clicking [${label}] on ${route}`)
  }
  console.log(route.padEnd(70), n, 'controls')
}
console.log(`\n${clicks} clicks, ${dead} unclickable, ${errors.length} errors`)
errors.slice(0, 15).forEach((e) => console.log(e))
await browser.close()
