/** Fictional dashboard data — shapes shared by widgets and the live hook. */

export interface TrafficPoint {
  time: string;
  requests: number;
  p95: number;
}

export interface LoadSlice {
  category: string;
  value: number;
  summary: string;
  color: string;
}

export type EventState = 'OK' | 'SYNC' | 'INFO' | 'WARN' | 'ERROR';

export interface EventRow {
  id: number;
  time: string;
  category: string;
  module: string;
  message: string;
  state: EventState;
  latencyMs: number;
  load: number;
  trend: number[];
}

export interface SensorZone {
  zone: string;
  value: number;
}

export const LOAD_DISTRIBUTION: LoadSlice[] = [
  { category: 'Core API', value: 38, summary: 'Core API 38%', color: '#1693d4' },
  { category: 'Realtime', value: 26, summary: 'Realtime 26%', color: '#b23ccb' },
  { category: 'Batch', value: 14, summary: 'Batch 14%', color: '#e8920f' },
  { category: 'Idle', value: 22, summary: 'Idle 22%', color: '#cdd6e3' },
];

export const LOAD_TOTAL_UTILIZATION = 78;

export const SENSOR_ZONES: SensorZone[] = [
  { zone: 'Zone A', value: 85 },
  { zone: 'Zone B', value: 65 },
  { zone: 'Zone C', value: 45 },
];

/* ---------------- Event log generator (hundreds of rows) ---------------- */

interface CategoryDef {
  category: string;
  icon: string;
  modules: string[];
  messages: string[];
}

const CATEGORIES: CategoryDef[] = [
  {
    category: 'Gateway',
    icon: 'gateway',
    modules: ['Gateway-01', 'Gateway-02', 'Edge-Proxy', 'LB-Primary'],
    messages: [
      'Latency normalized after spike',
      'Upstream pool rebalanced',
      'TLS handshake renegotiated',
      'Rate limiter threshold reached',
      'Health probe recovered',
    ],
  },
  {
    category: 'Compute',
    icon: 'compute',
    modules: ['Node AMS-EU-14', 'Node US-W-3', 'Scheduler', 'Worker-Pool-B'],
    messages: [
      'Node rebalanced across zone',
      'Autoscaler added 2 replicas',
      'CPU throttling detected',
      'Container image pulled',
      'Job queue drained',
    ],
  },
  {
    category: 'Storage',
    icon: 'storage',
    modules: ['Cache-Cluster', 'Object-Store', 'WAL-Writer', 'Index-Shard-7'],
    messages: [
      'Cache refresh completed',
      'Compaction finished',
      'Replica caught up to leader',
      'Snapshot persisted',
      'Disk pressure warning',
    ],
  },
  {
    category: 'Network',
    icon: 'pulse',
    modules: ['Mesh-Router', 'DNS-Resolver', 'CDN-Edge', 'Peering-Link'],
    messages: [
      'Throughput threshold warning',
      'Packet loss within tolerance',
      'Route table converged',
      'Subscriber pool resized',
      'Failover path activated',
    ],
  },
  {
    category: 'Security',
    icon: 'alerts',
    modules: ['AuthSvc', 'Token-Vault', 'WAF', 'Audit-Log'],
    messages: [
      'Token rotation scheduled',
      'Anomalous login blocked',
      'Certificate renewed',
      'Policy sync completed',
      'Rule set reloaded',
    ],
  },
  {
    category: 'Realtime',
    icon: 'sensors',
    modules: ['Stream-Ingest', 'Pub-Sub', 'WS-Gateway', 'Fanout-Engine'],
    messages: [
      'Subscriber pool resized',
      'Backpressure relieved',
      'Partition reassigned',
      'Consumer lag cleared',
      'Heartbeat re-established',
    ],
  },
];

const STATES: EventState[] = ['OK', 'OK', 'OK', 'SYNC', 'INFO', 'INFO', 'WARN', 'ERROR'];

// Small deterministic-ish PRNG so the data is stable within a session.
function makeTrend(seed: number): number[] {
  const out: number[] = [];
  let v = 40 + (seed % 40);
  for (let i = 0; i < 16; i++) {
    v += Math.sin(seed + i) * 8 + (((seed * (i + 3)) % 11) - 5);
    out.push(Math.max(5, Math.min(100, Math.round(v))));
  }
  return out;
}

function pad(n: number): string {
  return n.toString().padStart(2, '0');
}

function generateEvents(count: number): EventRow[] {
  const rows: EventRow[] = [];
  // Start at 19:42:11 and step backwards a few seconds per row.
  let totalSeconds = 19 * 3600 + 42 * 60 + 11;
  for (let i = 0; i < count; i++) {
    const cat = CATEGORIES[i % CATEGORIES.length];
    const module = cat.modules[(i * 3) % cat.modules.length];
    const message = cat.messages[(i * 5) % cat.messages.length];
    const state = STATES[(i * 7) % STATES.length];
    const h = Math.floor(totalSeconds / 3600) % 24;
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    rows.push({
      id: i + 1,
      time: `${pad(h)}:${pad(m)}:${pad(s)}`,
      category: cat.category,
      module,
      message,
      state,
      latencyMs: 8 + ((i * 13) % 240),
      load: 12 + ((i * 17) % 86),
      trend: makeTrend(i + 1),
    });
    totalSeconds -= 7 + (i % 9);
  }
  return rows;
}

export const EVENT_LOG: EventRow[] = generateEvents(340);

/* ---------------- Treemap (service map) derived from the event log ---------------- */

export interface TreemapNode {
  name: string;
  parent: string | null;
  value: number | null;
  category: string;
}

export const CATEGORY_COLORS: { category: string; color: string }[] = [
  { category: 'Gateway', color: '#1693d4' },
  { category: 'Compute', color: '#b23ccb' },
  { category: 'Storage', color: '#e8920f' },
  { category: 'Network', color: '#18ac79' },
  { category: 'Security', color: '#e0556a' },
  { category: 'Realtime', color: '#6d57e0' },
];

/** Category → module hierarchy; leaf value = number of events.
 * Top-level (category) nodes use parent:null + value:null; `rootTitle` on the
 * treemap supplies the synthetic root, and parent values are summed from leaves. */
function buildServiceMap(): TreemapNode[] {
  const nodes: TreemapNode[] = [];
  const byModule = new Map<string, { count: number; category: string }>();
  const cats = new Set<string>();
  for (const e of EVENT_LOG) {
    cats.add(e.category);
    const cur = byModule.get(e.module) ?? { count: 0, category: e.category };
    cur.count += 1;
    byModule.set(e.module, cur);
  }
  for (const c of cats) nodes.push({ name: c, parent: null, value: null, category: c });
  // Spread the leaf values widely (deterministic) so the treemap shows a real
  // mix of big/small rectangles at a glance, not uniform cells.
  let idx = 0;
  for (const [mod, info] of byModule) {
    const weight = 0.35 + ((idx * 7) % 13) + (((idx * idx) % 5) * 0.8); // ~0.35 .. ~15
    const value = Math.max(4, Math.round(info.count * weight));
    nodes.push({ name: mod, parent: info.category, value, category: info.category });
    idx += 1;
  }
  return nodes;
}

export const SERVICE_MAP: TreemapNode[] = buildServiceMap();
