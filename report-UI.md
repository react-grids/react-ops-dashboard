# NEBULA OPS — Ignite UI for React Component Report

How the dashboard was built with **Ignite UI for React**, which components were
used where, and the notable techniques/workarounds applied.

## Packages

| Package | Why | Theme CSS imported (`src/main.tsx`) |
|---|---|---|
| `igniteui-react` | Core UI: tile manager, nav drawer, cards, inputs, buttons, avatars, badges, icons, linear progress | `igniteui-webcomponents/themes/light/material.css` |
| `igniteui-react-charts` | Traffic Trend (area) + Load Distribution (donut) | — (uses the webcomponents theme) |
| `igniteui-react-grids` | Event Monitor data grid | `igniteui-react-grids/grids/themes/light/material.css` |

Theme is **Material Light**. App-level palette + chrome overrides live in
[`src/app/theme.css`](src/app/theme.css).

## Component map

### Layout shell — [`src/app/layout/`](src/app/layout/)

| UI element | Ignite component(s) | Notes |
|---|---|---|
| Left navigation rail | `IgrNavDrawer` | Pinned permanently into the flow (see workaround #2). Open/close toggled via React state. |
| Menu items | `IgrNavDrawerItem` | `active` prop bound to the current route; `slot="icon"` + `slot="content"`. Click → React Router `navigate()`. |
| Brand mark | `IgrAvatar` + `IgrIcon` | Gradient circle with a `+` glyph. |
| "LIVE" tag | `IgrBadge` | `variant="info"` on the Overview item. |
| Collapse / re-open | `IgrIconButton` | Collapse button in the brand row; floating re-open button (`AppShell`) shown when collapsed. |
| System Status bars | `IgrLinearProgress` | Network / Sync, `hideLabel`. |

### Overview dashboard — [`src/app/overview/`](src/app/overview/)

| Widget | Ignite component(s) | Notes |
|---|---|---|
| **Tile layout (all widgets)** | `IgrTileManager` + `IgrTile` | `columnCount={12}`, `gap`, `dragMode="tile-header"`, `resizeMode="hover"`. Every widget is an `IgrTile` so it can be reordered (drag header), resized (hover adorners), and maximized/fullscreen. Layout persists via `saveLayout()`/`loadLayout()` to `localStorage`. |
| Page header | `IgrInput` (+ `IgrIcon` `slot="prefix"`), `IgrButton` | Search field and the cyan **RUN DIAGNOSTIC** button. |
| KPI cards (×4) | `IgrTile`, `IgrAvatar`, `IgrIcon` | Label in `slot="title"`, status circle in `slot="actions"`. `disableFullscreen`/`disableMaximize` to keep them clean. |
| **Traffic Trend** | `IgrCategoryChart` (`chartType="Area"`) | Single cyan area series bound to a 24h `requests/min` array; zoom disabled, custom axis label/gridline colors. |
| **Load Distribution** | `IgrDoughnutChart` + `IgrRingSeries` | `innerExtent={0.7}`, per-slice `brushes`, white slice outlines. The "78% utilization" center label is an absolutely-positioned overlay; the legend rows are custom markup for full styling control. |
| **Event Monitor** | `IgrGrid` + `IgrColumn` | `autoGenerate={false}` with explicit columns. The STATE column uses a `bodyTemplate` render function returning a colored pill per status. |
| **Sensor Blocks** | `IgrLinearProgress` | Zone A/B/C health bars. |
| Placeholder pages | `IgrIcon`, `IgrButton` | "Coming soon" pages for Analytics/Sensors/Alerts/Settings. |

### Icons
All icons are registered once via `registerIconFromText(name, svg, 'nebula')`
in [`src/app/icons.ts`](src/app/icons.ts) and rendered with `IgrIcon` /
`IgrIconButton` using `collection="nebula"`.

## Module registration
Per Ignite guidance, **chart modules require explicit registration** at module
level (core `igniteui-react` components auto-register):

```ts
IgrCategoryChartModule.register();   // traffic-trend.tsx
IgrDoughnutChartModule.register();   // load-distribution.tsx
IgrRingSeriesModule.register();
```

`IgrGrid` / `IgrColumn` auto-register in this version (`IgrGridModule.register`
is deprecated and intentionally **not** called).

## Patterns & workarounds worth knowing

1. **Missing type declarations.** `igniteui-react` and `igniteui-react-grids`
   ship their `.d.ts` files under `node_modules/<pkg>/src/`, but the package
   `exports`/`typings` point at a non-existent root path → `TS7016` under
   strict mode. Fixed with `baseUrl` + `paths` in
   [`tsconfig.app.json`](tsconfig.app.json) mapping each module to its real
   `src/*.d.ts`. (`igniteui-react-charts` resolves fine on its own.)

2. **`IgrNavDrawer` is a flyout.** Its `base` part defaults to
   `position: fixed`, so the host collapses to 0 width and overlays content.
   For a permanent rail it's pinned with `::part(base){ position: relative }`
   and a fixed host width; the open/close toggle animates the width.

3. **Charts need a definite-height container.** `IgrCategoryChart` has no
   intrinsic height, so `height:100%` against an indefinite parent renders a
   0-tall canvas. Fixed by making `igc-tile::part(content-container)` a flex
   column and absolutely filling the chart inside a sized
   (`min-height`) relative container.

4. **Grid cell template** uses a render function:
   `bodyTemplate={(ctx) => <span …>{ctx.cell.value}</span>}`.

5. **Tile Manager column sizing.** With `columnCount={12}` the default
   `minColumnWidth` (~200px) overflows horizontally; set a small
   `minColumnWidth` so 12 columns fit.

6. **Component styling via CSS parts.** Brand/KPI avatar backgrounds, nav-item
   active state, progress track, the primary button color, and solid maximized
   tiles are all themed through `::part(...)` selectors in `theme.css` (e.g.
   `igc-avatar::part(base)`, `igc-tile[maximized]::part(base)`,
   `igc-button.neb-primary-btn::part(base)`).

## Verification
- `npx tsc -p tsconfig.app.json --noEmit` — passes
- `npm run build` (`tsc -b` + Vite) — passes
- Manual (Playwright): charts render, grid renders with colored STATE pills,
  KPI/chart live updates tick, nav collapse/reopen works, tile maximize is
  fully solid, nav routing to placeholders works.

## Run it
```bash
npm install
npm start   # http://localhost:3003
```

---

## Update — richer dashboard, theming & tooltips

Additional Ignite UI components and features added in a second pass:

| Area | Ignite component(s) | Notes |
|---|---|---|
| **Theme switcher** | `configureTheme('material', 'light'\|'dark')` | Runtime Material Light/Dark switch in **Settings**, persisted to `localStorage`. Drives every Ignite component (incl. the grid) plus our `data-theme` CSS tokens. |
| Settings controls | `IgrButtonGroup`, `IgrToggleButton`, `IgrCard`, `IgrCardHeader`, `IgrCardContent` | Segmented Light/Dark selector. |
| **Component tooltips** | `IgrTooltip` (+ `IgrIcon`) | Each widget has an ⓘ in its header; hovering lists the `Igr*` components powering it (`WidgetInfo`). |
| **Event Monitor (rich)** | `IgrGrid`, `IgrColumn`, `IgrColumnGroup`, `IgrGridToolbar`, `IgrGridToolbarActions`, `IgrGridToolbarTitle`, `IgrGridToolbarPinning`, `IgrGridToolbarHiding`, `IgrSparkline`, `IgrIcon` | ~340 mock events. Dense (`--ig-size: var(--ig-size-small)`), **row grouping** by category, **pinned** Module column, **column group** "Telemetry", Excel-style filtering, column moving/pinning/hiding via toolbar. Cell templates: category icon, colored State pill, threshold-colored latency, CSS load bar, per-row **`IgrSparkline`** trend. |
| **Streaming chart** | `IgrCategoryChart` | Real-time sliding 90-point window (requests/min + p95), advanced every second; transitions disabled for smooth streaming; axis colors theme-aware. |

### Additional patterns/workarounds

7. **Nav drawer = modal by default.** `IgrNavDrawer` renders as a modal `<dialog>` for non-relative positions (light-dismiss on outside click → desync with app state). Use **`position="relative"`** to render it inline as a `<nav>` — a permanent rail that only toggles via the button and reflows the content when collapsed.
8. **Runtime theming.** Prefer `configureTheme()` over swapping static theme CSS at runtime; keep accent `--ig-*-500` anchors constant and flip surface/text via a `data-theme` attribute. Chart/donut series colors are passed from JS, so read the active variant (via `useTheme`) to pick light/dark-appropriate axis/outline colors.
9. **`IgrSparkline`** uses singular `brush`/`markerBrush` (not `brushes`); needs `IgrSparklineModule.register()`. It renders fine inside virtualized grid cell templates.
10. **Clean circular icon buttons.** Like avatars, `IgrIconButton`'s `base` part carries a background; round it via `::part(base){ border-radius:50% }` for a crisp FAB instead of a "funky" square.

---

## Update — chart Toolbar, Treemap & full-screen charts

| Area | Ignite component(s) / package | Notes |
|---|---|---|
| **Chart Toolbar** | `IgrToolbar` (**`igniteui-react-layouts`**) + `IgrCategoryChartToolbarModule` (charts) | Companion toolbar wired to the Traffic Trend chart via `toolbar.target = chart`. Built-in zoom / analyze / copy-as-image tools. |
| **Treemap** | `IgrTreemap` (`igniteui-react-charts`) | "Service Map" tile — hierarchical Category → Module view built from the Event Monitor data; rectangle area = event count; `fillBrushes` palette + `headerDisplayMode="Overlay"`. |
| **Full-screen charts** | CSS | `igc-tile::part(base){display:flex;flex-direction:column}` + `::part(content-container){flex:1}` so charts fill the entire tile when maximized/fullscreen. |

Both the Toolbar and Treemap are discoverable through the **igniteui-cli MCP** (`get_doc treemap-chart`, `get_doc toolbar`) — no external doc links needed. See gotchas #9–#12 in project memory for the treemap data shape (`parent:null`/`value:null` + `rootTitle`), the tooltip element-anchor fix, the layouts version-pin, and the maximize flex chain.
