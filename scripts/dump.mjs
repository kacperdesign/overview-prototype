import { chromium } from 'playwright'
import { resolve } from 'node:path'
const [,, name, maxY = '900'] = process.argv
const b = await chromium.launch({ channel: 'chrome' })
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
await p.goto('file://' + resolve('_ref/html/' + name + '.html'))
await p.waitForTimeout(500)
const rows = await p.evaluate((maxY) => {
  const out = []
  const walk = (el, d) => {
    if (!(el instanceof HTMLElement || el instanceof SVGElement)) return
    const r = el.getBoundingClientRect()
    if (r.width === 0 || r.height === 0 || r.top > +maxY) return
    const cs = getComputedStyle(el)
    const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ').trim()
    const bg = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' ? cs.backgroundColor : (cs.backgroundImage !== 'none' ? cs.backgroundImage.slice(0, 90) : '')
    const bd = parseFloat(cs.borderTopWidth) || parseFloat(cs.borderBottomWidth) || parseFloat(cs.borderLeftWidth) ? `${cs.borderTopWidth}/${cs.borderRightWidth}/${cs.borderBottomWidth}/${cs.borderLeftWidth} ${cs.borderTopColor}` : ''
    if (el.tagName.toLowerCase() !== 'svg' && (own || bg || bd)) {
      out.push([
        '  '.repeat(Math.min(d, 12)) + el.tagName.toLowerCase(),
        `[${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}]`,
        own ? JSON.stringify(own.slice(0, 40)) : '',
        own ? `${cs.fontFamily.split(',')[0]} ${cs.fontSize}/${cs.lineHeight} w${cs.fontWeight} ${cs.color}${cs.textTransform !== 'none' ? ' ' + cs.textTransform : ''}${cs.letterSpacing !== 'normal' ? ' ls' + cs.letterSpacing : ''}` : '',
        bg ? 'bg:' + bg : '', bd ? 'bd:' + bd : '',
        parseFloat(cs.borderRadius) ? 'r:' + cs.borderRadius : '',
        cs.boxShadow !== 'none' ? 'sh:' + cs.boxShadow.slice(0, 70) : '',
        (cs.paddingTop + ' ' + cs.paddingRight + ' ' + cs.paddingBottom + ' ' + cs.paddingLeft) !== '0px 0px 0px 0px' ? 'p:' + cs.paddingTop + ' ' + cs.paddingRight + ' ' + cs.paddingBottom + ' ' + cs.paddingLeft : '',
        cs.gap !== 'normal' && cs.gap !== '0px' ? 'gap:' + cs.gap : '',
      ].filter(Boolean).join(' '))
    }
    for (const c of el.children) walk(c, d + 1)
  }
  walk(document.body, 0)
  return out
}, maxY)
console.log(rows.join('\n'))
await b.close()
