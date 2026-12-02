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
- **Date range** changes the labels, not the numbers. A preset (Past 30 days…) replaces the From/To fields and Apply with a
  "Showing Oct 2 – Oct 31, 2026" line; "Custom range" brings them back.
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

## Where the prototype corrects the canvas

The canvas contradicts itself in a few places; the prototype makes the figures agree (and they differ from the canvas):

- Eastgate: 360 compliance reviews and "0 of 1" monthly report in the table too (the canvas row says 2,802 and "0 of 6");
  the 2,442 reviews move to the generated sites, so the total stays 10,580.
- Customer score is the real average of the 10 scored sites (90.6%, the canvas says 88.2%); the Completed reports card
  sums the rows.
- AU 700 is 24 instruments, 86 failures, 3 offline, as its five sites add up (the canvas card says 30 / 88 / 4).
- Downtime: 2,290 hours in total, 1,640 of them on the four selected types (the canvas says 2,720 for the four); the
  percentage is hours divided by 730 h per instrument, so 1.4% by site and 1.4% by type, not 3.1%. The instrument count is
  the sum of the rows (232), not 101. Customer score by type is 90.5% (the canvas says 87.0).
- Down-for-maintenance and service-report counts are the sums of the rows.

## Sample: logo on a gradient tile

`http://127.0.0.1:5199/?logo=tile` draws the llama in white on a 32 px square with a 4 px radius filled with the brand
gradient. Without the parameter the logo is the canvas one. Pick one and the other can go (`src/components/Logo.tsx`).

## Known differences from the canvas

- Digits are tabular (as rendered on the canvas); fonts are Inter and Poppins bundled through Fontsource.
- The canvas's sort arrow on **Score** (All sites) points down while rows run ascending; the prototype shows ↑ for ascending
  throughout.
- The sidebar toggle is 16 px like the other icons (the first version was 20 px). When the sidebar is collapsed, the logo
  turns into the expand icon on hover.
- The sites filter list is taller than the 88 px the canvas draws, so more than two rows are visible at once.
