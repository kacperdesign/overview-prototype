import { chromium } from 'playwright'
const url = process.argv[2] ?? 'http://127.0.0.1:5199/'
const b = await chromium.launch({ channel: 'chrome', args: ['--no-proxy-server'] })
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
p.setDefaultTimeout(5000)
const errs = []
p.on('console', m => m.type() === 'error' && errs.push(m.text()))
p.on('pageerror', e => errs.push(String(e)))
p.on('requestfailed', r => errs.push('REQFAIL ' + r.url() + ' ' + r.failure()?.errorText))
p.on('response', r => r.status() >= 400 && errs.push('HTTP ' + r.status() + ' ' + r.url()))
await p.goto(url)
await p.waitForTimeout(1500)
await p.screenshot({ path: '_ref/proto/first.png' })
console.log('errors:', JSON.stringify(errs.slice(0, 6)))
console.log((await p.locator('body').innerText()).slice(0, 200).replace(/\n+/g, ' | '))
await b.close()
