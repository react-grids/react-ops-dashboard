# Building a Real‑Time React Dashboard with a React Data Grid and a React Layout / Tile Manager

> **TL;DR** — **NEBULA OPS** is a fictional, real‑time operations dashboard built with **React 19**, **Vite**, **TypeScript**, and **[Ignite UI for React](https://www.infragistics.com/products/ignite-ui-react)**. It pairs a feature‑rich **React Data Grid** (row grouping, pinned columns, multi‑column header groups, Excel‑style filtering, per‑row sparklines) with a drag‑and‑drop **React Layout / Tile Manager** that lets users reorder, resize, maximize, and persist every widget. This post walks through how it's built, which components do the heavy lifting, and the gotchas worth knowing.

**🚀 [View the live demo →](https://react-grids.github.io/react-ops-dashboard/)**

Try it yourself: drag a tile by its header to reorder, resize from the edges, maximize any widget, watch the traffic chart stream live, and flip Light/Dark on the Settings page.

![NEBULA OPS — a real-time React dashboard built with the Ignite UI for React Data Grid and Tile Manager, showing KPI cards, a live streaming area chart, a donut chart, a grouped data grid, sensor health bars, and a treemap service map](docs/images/nebula-ops-dashboard.png)

---

## What is NEBULA OPS?

NEBULA OPS is an example **React dashboard** that demonstrates how far you can push two Ignite UI for React building blocks — the **React Data Grid** and the **React Tile Manager (Layout)** — inside a single, cohesive, real‑time UI. Everything on screen is fictional telemetry, generated client‑side, so the project is safe to fork, demo, and learn from.

It answers a common question developers ask: *"What does a production‑grade React data grid and a draggable dashboard layout actually look like when they're wired together?"*

**At a glance:**

| Feature | Built with |
|---|---|
| Drag‑reorder, resize, maximize, **persisted** dashboard | `IgrTileManager` + `IgrTile` (React Layout / Tile Manager) |
| Grouped, pinned, filterable data grid with rich cell templates | `IgrGrid` + `IgrColumn` (React Data Grid) |
| Live streaming area chart (90‑point sliding window) | `IgrCategoryChart` + chart `IgrToolbar` |
| Service‑share donut with center overlay | `IgrDoughnutChart` + `IgrRingSeries` |
| Per‑row inline trend charts | `IgrSparkline` |
| Hierarchical "Service Map" | `IgrTreemap` |
| Runtime Material **Light/Dark** theming | `configureTheme()` |

---

## Why use the Ignite UI for React Data Grid?

The **[Ignite UI React Data Grid](https://www.infragistics.com/products/ignite-ui-react/react/components/grids/grid/overview)** is the centerpiece of this dashboard's **Event Monitor** widget. A data grid earns its place in a real dashboard when it can present hundreds of rows densely *and* keep them scannable. Here's what the grid does in NEBULA OPS — and why each capability matters:

- **Row grouping by category** — events collapse into `Gateway`, `Compute`, `Storage`, `Network`, `Security`, and `Realtime` sections, set imperatively via `groupingExpressions`.
- **Pinned first column** — the `Module` column stays put while you scroll the telemetry columns horizontally.
- **Multi‑column header group** — a `Telemetry` `IgrColumnGroup` spans `Latency`, `Load`, and `Trend`.
- **Excel‑style filtering, sorting, and column moving** — `filterMode="excelStyleFilter"`, `sortable`, and `moving` columns.
- **A grid toolbar** with column **pinning**, **hiding**, and **Excel export** (`IgrGridToolbarPinning`, `IgrGridToolbarHiding`, `IgrGridToolbarExporter`).
- **Richly visual cell templates** via `bodyTemplate` render functions:
  - a category **icon** next to each module,
  - a **colored status pill** (OK / SYNC / INFO / WARN / ERROR),
  - **threshold‑colored latency** numbers,
  - an inline **CSS load bar**, and
  - a **per‑row `IgrSparkline`** that renders cleanly inside the virtualized grid cells.

```tsx
// The grid is the showcase: grouped, pinned, header groups, rich templates.
<IgrGrid
  ref={gridRef}
  data={EVENT_LOG}
  primaryKey="id"
  autoGenerate={false}
  allowFiltering
  filterMode="excelStyleFilter"
  moving
>
  <IgrColumn field="module" header="Module" pinned sortable bodyTemplate={moduleTemplate} />
  <IgrColumn field="state" header="State" sortable bodyTemplate={stateTemplate} />
  <IgrColumnGroup header="Telemetry">
    <IgrColumn field="latencyMs" header="Latency" dataType="number" sortable bodyTemplate={latencyTemplate} />
    <IgrColumn field="load" header="Load" bodyTemplate={loadTemplate} />
    <IgrColumn field="trend" header="Trend" bodyTemplate={trendTemplate} />
  </IgrColumnGroup>
</IgrGrid>
```

See the full implementation in [`src/app/overview/widgets/event-monitor.tsx`](src/app/overview/widgets/event-monitor.tsx).

---

## What is a React Layout / Tile Manager, and why does it matter?

A **React Tile Manager** is a layout component that turns a static dashboard into a *workspace*. Instead of hard‑coding widget positions, you wrap each widget in a tile and let users arrange the board to their needs — then persist that arrangement.

In NEBULA OPS, **every widget lives inside one `IgrTileManager`**, so the entire dashboard is interactive:

- **Drag to reorder** — grab a tile by its header (`dragMode="tile-header"`).
- **Resize on hover** — adorners appear on hover (`resizeMode="hover"`).
- **Maximize / fullscreen** — any tile can expand to fill the board.
- **Persisted layout** — `saveLayout()` / `loadLayout()` round‑trip the arrangement through `localStorage`, so a user's custom board survives a page reload.
- **A responsive 12‑column grid** — `columnCount={12}` with per‑tile `colSpan` / `rowSpan`.

```tsx
<IgrTileManager
  ref={managerRef}
  columnCount={12}
  gap="16px"
  dragMode="tile-header"
  resizeMode="hover"
>
  <KpiTile … />        {/* 4 KPI cards */}
  <TrafficTrend … />   {/* live streaming area chart */}
  <LoadDistribution /> {/* donut */}
  <EventMonitor />     {/* the React Data Grid */}
  <SensorBlocks />     {/* health bars */}
  <TreemapView />      {/* service map */}
</IgrTileManager>
```

```tsx
// Persist the user's custom board across reloads.
const saved = localStorage.getItem(LAYOUT_KEY);
if (saved) manager.loadLayout(saved);
window.addEventListener('beforeunload', () =>
  localStorage.setItem(LAYOUT_KEY, manager.saveLayout())
);
```

See [`src/app/overview/overview.tsx`](src/app/overview/overview.tsx).

---

## What components power the dashboard?

NEBULA OPS is intentionally a tour of Ignite UI for React. Each widget header carries an ⓘ tooltip naming the controls behind it.

| Widget | Ignite UI for React component(s) |
|---|---|
| **Tile dashboard** | `IgrTileManager`, `IgrTile` |
| **KPI cards** (×4) | `IgrTile`, `IgrAvatar`, `IgrIcon` |
| **Traffic Trend** (live area chart) | `IgrCategoryChart`, `IgrToolbar`, `IgrCategoryChartToolbar` |
| **Load Distribution** (donut) | `IgrDoughnutChart`, `IgrRingSeries` |
| **Event Monitor** (data grid) | `IgrGrid`, `IgrColumn`, `IgrColumnGroup`, `IgrGridToolbar`, `IgrSparkline` |
| **Sensor Blocks** (health bars) | `IgrLinearProgress` |
| **Service Map** (treemap) | `IgrTreemap` |
| **Left navigation rail** | `IgrNavDrawer`, `IgrNavDrawerItem`, `IgrBadge` |
| **Page header** | `IgrInput`, `IgrButton`, `IgrIcon` |
| **Settings theme switcher** | `IgrButtonGroup`, `IgrToggleButton`, `IgrCard` |

A full component‑by‑component breakdown lives in [`report-UI.md`](report-UI.md).

---

## How does the live, real‑time data work?

The **Traffic Trend** chart feels alive: a dense **~90‑point sliding window** streams a **new data point every second** across two series (requests/min + p95), and the four KPI cards tick in lockstep. To keep dragging and resizing smooth while data streams, updates are driven with React 19's **`useEffectEvent()`** (to read the latest state without re‑subscribing the interval) plus **`startTransition`** (to mark the data churn as non‑urgent). Chart transitions are disabled so the stream reads as a true real‑time signal rather than an animation. See [`src/app/overview/use-live-metrics.ts`](src/app/overview/use-live-metrics.ts).

---

## How is theming handled (Light / Dark)?

NEBULA OPS ships **Material Light and Dark**, switchable at runtime on the **Settings** page and persisted to `localStorage`. The switch uses Ignite UI's `configureTheme('material', 'light' | 'dark')` runtime API.

One important nuance: the runtime theme API restyles the components' shadow DOM but **not** the document‑level palette. For a fully dark UI with no light bleed, NEBULA OPS also overrides the **surface color and the full gray ramp** at the document root via a `data-theme` attribute, and passes theme‑aware color strings into the charts and treemap (which take JS colors, not CSS variables). See [`src/app/theme/theme-provider.tsx`](src/app/theme/theme-provider.tsx) and [`src/app/theme.css`](src/app/theme.css).

---

## Tech stack

- **[React 19](https://react.dev/)** — functional components, `useEffectEvent()`, document metadata, `ref` as prop.
- **[Vite](https://vitejs.dev/)** — dev server and build.
- **TypeScript** — strict mode throughout.
- **[React Router](https://reactrouter.com/)** — routed shell (Overview / Analytics / Sensors / Alerts / Settings).
- **Ignite UI for React** — `igniteui-react`, `igniteui-react-grids`, `igniteui-react-charts`, `igniteui-react-inputs`, `igniteui-react-layouts`.

---

## Getting started

> **Live demo:** [react-grids.github.io/react-ops-dashboard](https://react-grids.github.io/react-ops-dashboard/) — deployed automatically from `master` via GitHub Actions ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server (http://localhost:3003)
npm start

# 3. Build for production
npm run build

# 4. Preview the production build
npm run preview
```

> **Tip:** If port `3003` is in use, Vite will pick the next free port and print the URL.

---

## Project structure

```text
src/app/
├── layout/        # App shell + left navigation rail (IgrNavDrawer)
├── overview/      # The dashboard
│   ├── overview.tsx          # IgrTileManager + all widgets
│   ├── use-live-metrics.ts   # Real-time streaming data
│   ├── mock-data.ts          # ~340 fictional events
│   └── widgets/              # KPI, traffic, donut, grid, sensors, treemap
├── settings/      # Runtime Light/Dark theme switcher
├── theme/         # Theme provider
└── theme.css      # Palette + CSS ::part() chrome overrides
```

---

## Frequently asked questions

**Is this a real monitoring tool?**
No. All metrics, events, and telemetry are fictional and generated in the browser. It's a demo of Ignite UI for React.

**Can I use the React Data Grid without the rest?**
Yes. `igniteui-react-grids` is an independent package. The [`event-monitor.tsx`](src/app/overview/widgets/event-monitor.tsx) widget is a self‑contained example of grouping, pinning, column groups, toolbar actions, and cell templates.

**Does the dashboard layout really persist?**
Yes. The Tile Manager serializes its layout with `saveLayout()` and restores it with `loadLayout()` from `localStorage`, so your reordered/resized board survives a reload.

**Which React version is required?**
React 19. The project uses React 19 features including `useEffectEvent()` and in‑component document metadata.

**How do I recreate this from scratch?**
See [`RECREATE.md`](RECREATE.md) — a single, self‑contained prompt (plus the screenshot) that regenerates the entire app with Claude Code using the Ignite UI MCP servers and skills.

---

## Learn more

- [**Ignite UI for React Data Grid**](https://www.infragistics.com/products/ignite-ui-react/react/components/grids/grid/overview)
- [**Ignite UI for React Tile Manager**](https://www.infragistics.com/products/ignite-ui-react/react/components/layouts/tile-manager)
- [**Ignite UI for React** (all components)](https://www.infragistics.com/products/ignite-ui-react)
- [**React documentation**](https://react.dev/)
- [**Vite documentation**](https://vitejs.dev/guide/)

---

<sub>Built with React 19, Vite, TypeScript, and Ignite UI for React. Dashboard data is fictional. See [`report-UI.md`](report-UI.md) for the full component report and [`RECREATE.md`](RECREATE.md) to rebuild it.</sub>
