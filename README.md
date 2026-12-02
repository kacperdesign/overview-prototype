# LabLogs: Overview redesign (clickable prototype)

A local, throwaway prototype of the **Overview: Redesign** page of the `lablogs redesign` canvas (both flows, 11 screens),
built to be shown to the client by sharing a screen. It lives outside the `ell` repository and touches none of its files.

No backend, no login, no network: all data is in `src/data`, fonts are bundled. It works offline.

## Run it

```bash
npm install          # once
npm run dev          # http://127.0.0.1:5199
```

To hand someone a static copy: `npm run build` writes `dist/` (relative paths, works from any folder or any static host).

## Flows

Everything on screen is clickable. The two flows are joined by **Group by**.

**View by site**: Overview (all sites) → site → department → unit → instruments (rows expand to the tasks with alerts).
**View by instrument type**: Overview (all types) → instrument type → sites → site's instruments (rows expand to the latest failures).

Besides drill-down links, these work as on the canvas: the date range menu (presets, From/To calendars, Apply), the sites
and instrument-type filters (search, Select all, Clear, "Hide sites not live yet", Cancel/Apply, "Clear filter"), the score
tabs, the four score chips and two "check next" links in the big card, sortable columns, the Export menu, breadcrumbs, the
collapsing sidebar and tooltips.

Anything the canvas draws that the prototype does not build (other sidebar items, the noncompliance tab, record pages,
real exports, sign out) answers with a toast, so the demo never dead-ends.

## What is real and what is made up

- **Drawn on the canvas, kept verbatim:** every figure on the 11 screens (scores, counts, KPI cards, the Eastgate and
  AU 700 / Site North drill-downs, the four-type and six-site selections).
- **Generated** (`src/data/*.ts`, seeded, so identical on every start): the rows the canvas does not draw (the other
  34 sites, 19 instrument types, their departments, units, instruments and alerts). Totals add up to the drawn ones.
- **Date range** changes the labels, not the numbers.
- With every site (or type) selected the KPI cards show the canvas figures; with any other selection they are computed
  from the rows. The two selections the canvas draws (six sites, four types) match it exactly.
- The sites filter on the instrument-type overview opens and applies but does not change the numbers.

## Where things are

```
src/data/        dataset (sites + hierarchy, instrument types), KPI rules, seeded random
src/state/       filters (range, sites, types) and toast, shared across screens
src/components/  Shell, PageHeader, KPI cards, FilterBar (range, calendars, multi-select), DataTable + tabs, common blocks
src/pages/       Overview (both modes), SiteFlow (site/department/unit), TypeFlow (type, type at site)
scripts/         shots.mjs compares the prototype with the canvas, smoke.mjs clicks every control
_ref/            canvas renders and measurements used for the comparison (not needed to run)
```

## Checking it against the canvas

With `npm run dev` running:

```bash
node scripts/shots.mjs          # clicks through the 11 screens, screenshots, reports % of differing pixels per screen
node scripts/smoke.mjs          # clicks every button and link on every screen, reports errors
```

`_ref/` holds the canvas HTML (re-rendered), screenshots and the diff images. Use the dev server on a port that is free
(the `ell` repository's strangler UI uses 5173).

## Known differences from the canvas

- Digits are tabular (as rendered on the canvas); fonts are Inter and Poppins bundled through Fontsource.
- The canvas's sort arrow on **Score** (All sites) points down while rows run ascending; the prototype shows ↑ for ascending
  throughout.
- The sites filter list is taller than the 88 px the canvas draws, so more than two rows are visible at once.
