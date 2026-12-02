import { chromium } from 'playwright'
import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'
const dir = resolve('_ref/html')
const b = await chromium.launch({ channel: 'chrome' })
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
for (const f of readdirSync(dir).filter(f => f.endsWith('.html'))) {
  await p.goto('file://' + dir + '/' + f)
  await p.waitForTimeout(600)
  await p.screenshot({ path: `_ref/shots/${f.replace('.html', '.png')}` })
  console.log('ok', f)
}
await b.close()
