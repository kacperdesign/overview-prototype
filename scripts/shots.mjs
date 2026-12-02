// Walks the prototype through the 11 canvas screens by clicking (as a user would), screenshots each at 1440x900
// and compares it with the canvas render in _ref/shots. Writes _ref/proto/<name>.png and _ref/diff/<name>.png.
import { chromium } from 'playwright'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { PNG } from 'pngjs'
import pixelmatch from 'pixelmatch'

const BASE = process.env.BASE ?? 'http://127.0.0.1:5199/'
mkdirSync('_ref/proto', { recursive: true })
mkdirSync('_ref/diff', { recursive: true })
const only = process.argv.slice(2)

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const sleep = (ms) => page.waitForTimeout(ms)
const btn = (name, opts = {}) => page.getByRole('button', { name, ...opts })

const SIX = ['Eastgate Clinical Laboratory', 'Copperfield Outpatient Lab', 'Alder Bay Blood Bank', 'Sunfield Family Medicine Lab', 'Harlow Point Pathology', 'Millbrook Regional Medical Center']
const FOUR = ['Abbott Architect ci4100', 'AU 700', 'BD Phoenix M50', 'Beckman DxH 900']

async function fresh(hash = '#/overview') {
  await page.goto(BASE + hash)
  await page.evaluate(() => (location.hash = '#/overview'))
  await page.reload()
  await sleep(500)
}
async function pickSites(names) {
  await btn(/Live sites|of \d+ sites/).click()
  await page.getByText('Clear', { exact: true }).click()
  for (const n of names) await page.getByRole('group').getByText(n, { exact: true }).click()
}
async function applyPanel() { await btn('Apply', { exact: true }).last().click() }

const screens = {
  'Overview-All-Sites': async () => {},
  'Overview-Date-Range': async () => { await btn('Custom range').click() },
  'Overview-Export': async () => { await btn('Export').click() },
  'Overview-Filtered': async () => {
    await pickSites(SIX); await applyPanel(); await btn(/6 of 46 sites/).click()
  },
  'Overview-Site-Departments': async () => {
    await pickSites(SIX); await applyPanel()
    await btn('Eastgate Clinical Laboratory').click(); await sleep(300)
    await page.getByRole('button', { name: 'Clinical Chemistry & Immunochemistry' }).hover()
  },
  'Overview-Departments-Units': async () => {
    await pickSites(SIX); await applyPanel()
    await btn('Eastgate Clinical Laboratory').click(); await sleep(200)
    await page.getByRole('button', { name: 'Clinical Chemistry & Immunochemistry' }).click(); await sleep(300)
  },
  'Overview-Unit-Instrument': async () => {
    await pickSites(SIX); await applyPanel()
    await btn('Eastgate Clinical Laboratory').click(); await sleep(200)
    await page.getByRole('button', { name: 'Clinical Chemistry & Immunochemistry' }).click(); await sleep(200)
    await btn('Core Chemistry').click(); await sleep(300)
  },
  'Instrument-All-Types': async () => { await page.getByRole('radio', { name: 'Instrument type' }).click(); await sleep(300) },
  'Instrument-Filtered': async () => {
    await page.getByRole('radio', { name: 'Instrument type' }).click(); await sleep(200)
    await btn(/All instrument types/).click()
    await page.getByText('Clear', { exact: true }).click()
    for (const n of FOUR) await page.getByRole('group').getByText(n, { exact: true }).click()
    await applyPanel(); await btn(/4 of 27 instrument types/).click()
  },
  'Instrument-Type-Sites': async () => {
    await page.getByRole('radio', { name: 'Instrument type' }).click(); await sleep(200)
    await btn(/All instrument types/).click()
    await page.getByText('Clear', { exact: true }).click()
    for (const n of FOUR) await page.getByRole('group').getByText(n, { exact: true }).click()
    await applyPanel(); await btn('AU 700', { exact: true }).click(); await sleep(300)
  },
  'Instrument-Site-Instruments': async () => {
    await page.getByRole('radio', { name: 'Instrument type' }).click(); await sleep(200)
    await btn(/All instrument types/).click()
    await page.getByText('Clear', { exact: true }).click()
    for (const n of FOUR) await page.getByRole('group').getByText(n, { exact: true }).click()
    await applyPanel(); await btn('AU 700', { exact: true }).click(); await sleep(200)
    await btn('Site North').click(); await sleep(300)
  },
}

const measure = () => {
  const out = []
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.textContent.replace(/\s+/g, ' ').trim()
    if (!t) continue
    const r = document.createRange(); r.selectNodeContents(n)
    const b = r.getBoundingClientRect()
    if (b.width === 0 || b.top > 900 || b.bottom < 0) continue
    if (n.parentElement.closest('svg,script,style')) continue
    out.push({ t, x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) })
  }
  return out
}
const refPage = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const compare = (a, b) => {
  const key = (list) => { const seen = {}; return list.map((e) => ({ ...e, k: e.t + '#' + (seen[e.t] = (seen[e.t] ?? -1) + 1) })) }
  const A = key(a), B = new Map(key(b).map((e) => [e.k, e]))
  const rows = []
  for (const e of A) {
    const m = B.get(e.k)
    if (!m) { rows.push({ t: e.t, miss: true, ref: e }); continue }
    const d = { dx: m.x - e.x, dy: m.y - e.y, dw: m.w - e.w, dh: m.h - e.h }
    if (Math.abs(d.dx) > 1 || Math.abs(d.dy) > 1 || Math.abs(d.dw) > 2) rows.push({ t: e.t, ...d, ref: `${e.x},${e.y} ${e.w}x${e.h}` })
  }
  return rows
}
const results = []
for (const [name, run] of Object.entries(screens)) {
  if (only.length && !only.includes(name)) continue
  try {
    await fresh()
    await run()
    await sleep(350)
    await page.evaluate(() => window.scrollTo(0, 0))
    await sleep(150)
    await page.screenshot({ path: `_ref/proto/${name}.png` })
    const mine = await page.evaluate(measure)
    await refPage.goto('file://' + process.cwd() + `/_ref/html/${name}.html`)
    const ref = await refPage.evaluate(measure)
    writeFileSync(`_ref/proto/${name}.cmp.json`, JSON.stringify(compare(ref, mine), null, 1))
    const a = PNG.sync.read(readFileSync(`_ref/shots/${name}.png`))
    const b = PNG.sync.read(readFileSync(`_ref/proto/${name}.png`))
    const diff = new PNG({ width: a.width, height: a.height })
    const n = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.2 })
    writeFileSync(`_ref/diff/${name}.png`, PNG.sync.write(diff))
    results.push(`${name.padEnd(30)} ${(100 * n / (a.width * a.height)).toFixed(2)}% pixels differ`)
  } catch (e) {
    results.push(`${name.padEnd(30)} FAILED: ${String(e).split('\n')[0]}`)
  }
}
console.log(results.join('\n'))
await browser.close()
