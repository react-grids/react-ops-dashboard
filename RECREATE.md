# Recreate Prompt — NEBULA OPS Dashboard

A single, self-contained prompt to recreate this app with Claude Code / Codex.
Assumes the **Ignite UI MCP servers + Ignite UI for React skills** are available, and
that you **attach the dashboard screenshot** (it supplies the layout, brand, and
dark-theme palette).

---

Recreate the attached dashboard as a **React 19 + Vite + TypeScript** app using **Ignite UI for React controls only**. Use the Ignite UI MCP + skills to pick/wire every control (don't hand-pick from memory). The screenshot is the **starting point — match its layout, brand, and dark-blue palette (read the dark-theme colors from it), then elevate it into a living, feature-rich demo** whose purpose is to show off Ignite UI controls.

**Shell:** a left nav rail (gradient brand mark, menu items with active state + a "LIVE" badge, and a system-status footer with labeled progress bars) beside a routed content area with a page header (title, search field, primary action button).

**Dashboard:** put **every widget in one tile dashboard** the user can **drag-reorder, resize, and maximize/fullscreen**, and **persist the layout**. Widgets:

- **4 KPI cards** — big value + unit + delta sub-line + a colored circular status icon.
- **Live traffic chart** — an area chart that feels real-time: a **dense sliding window (~90+ points) that streams a new point every second** (two series, e.g. requests + p95), smooth (transitions off), with a **chart toolbar** (zoom/analyze/copy). KPI values also tick live. Drive live updates with `useEffectEvent` + `startTransition` so dragging stays smooth.
- **Donut** — service share with a **count/% overlay in the hole** and a custom legend.
- **Data grid (the showcase — make it amazing)** — **hundreds of realistic mock rows**, dense sizing, **row-grouped by category**, **pinned** first column, a **multi-column "Telemetry" header group**, a **toolbar with column pinning/hiding + Excel export**, sortable + Excel-style filterable columns, **movable columns**, and **richly visual cell templates**: category icon, colored status pill, threshold-colored numbers, inline mini-bar, and a **per-row sparkline**.
- **Sensor blocks** — labeled health progress bars + footer stats.
- **Treemap of the grid data** — category→module hierarchy, area = a metric, with **widely varied values so big/small cells read at a glance** (not uniform).
- Each widget header carries a **tooltip naming the Ignite control(s)** powering it (this is a demo).

**Theming:** ship **Material Light and Dark**, switchable on a **Settings page** (runtime theme API, persisted). Dark mode must be **fully dark with no light bleed** (grid, inputs, panels all themed) and use the screenshot's navy/neon palette. Keep panels solid (incl. when maximized), icons clean/circular, and spacing comfortable.

**Bake in these gotchas up front:**

1. If an Ignite package ships types under `src/*.d.ts` but its `exports`/`typings` path 404s, add `tsconfig` `baseUrl`+`paths` to the real `.d.ts`. Pin all Ignite packages to one matching minor (npm ERESOLVE otherwise).
2. Make the nav a **permanent inline rail**, not the default modal/flyout (it light-dismisses and desyncs state); toggle open/closed and let content reflow.
3. Charts/treemap need a **definite-height** container — make the tile content a flex column and absolutely-fill the chart in a `position:relative;min-height` box (plain `height:100%` → 0-tall canvas; this also makes maximize/fullscreen fill).
4. Icon/avatar controls have a default background → make their inner part transparent + round it for clean circular icons.
5. Register chart/sparkline/treemap/toolbar modules at module level; set grid grouping imperatively; charts render `<canvas>` (no custom-element tags — don't assert on them).
6. Anchor tooltips by **element reference**, not id (id lookup fails inside the tile's shadow context).
7. Treemap: top-level nodes need `parent:null`+`value:null` with a synthetic root title (a 0-value root renders blank); color via the fill-brushes prop, not child style-mappings (they crash); give leaf values a **wide spread**.
8. **Theme switch:** the runtime theme API only restyles shadow DOM, NOT the document palette — so for dark mode you must override the surface color **and the full gray ramp** (inverted dark lightness stops) at the root, or the grid/inputs stay white. Pass theme-aware colors to charts (they take JS color strings).

Verify with `tsc --noEmit` + `npm run build`, and a screenshot in both themes.
