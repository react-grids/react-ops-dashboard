import { useEffect, useEffectEvent, useRef, useState, startTransition } from 'react';
import type { TrafficPoint } from './mock-data';

export interface LiveMetrics {
  throughput: number; // Gb/s
  throughputDelta: number; // % vs prev hour
  activeUsers: number;
  activeUsersDelta: number; // added in last 10 min
  errorRate: number; // %
  powerDraw: number; // kW
}

const INITIAL: LiveMetrics = {
  throughput: 8.42,
  throughputDelta: 12.4,
  activeUsers: 12940,
  activeUsersDelta: 318,
  errorRate: 0.73,
  powerDraw: 2.18,
};

const WINDOW = 90; // points kept in the sliding stream
const STREAM_MS = 1000; // push a new point every second
const KPI_EVERY = 3; // refresh KPI cards every 3 stream ticks

function walk(value: number, step: number, min: number, max: number): number {
  const next = value + (Math.random() - 0.5) * 2 * step;
  return Math.min(max, Math.max(min, next));
}

function fmtClock(totalSec: number): string {
  const h = Math.floor(totalSec / 3600) % 24;
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const p = (n: number) => n.toString().padStart(2, '0');
  return `${p(h)}:${p(m)}:${p(s)}`;
}

/** Seed a believable initial 90-point curve ending "now". */
function seedSeries(baseSec: number): TrafficPoint[] {
  const pts: TrafficPoint[] = [];
  for (let i = 0; i < WINDOW; i++) {
    const t = baseSec - (WINDOW - 1 - i);
    const wave = 460 + Math.sin(i / 7) * 120 + Math.sin(i / 2.3) * 30;
    const req = Math.round(wave + (i % 5) * 6);
    pts.push({ time: fmtClock(t), requests: req, p95: Math.round(req * 0.32 + 40) });
  }
  return pts;
}

/**
 * Simulated real-time telemetry. Returns the KPI values and a sliding-window
 * traffic stream (requests/min + p95 latency) that advances every second.
 *
 * `useEffectEvent` (React 19.2) reads the latest state inside the interval
 * without re-subscribing; `startTransition` keeps the stream updates
 * non-urgent so tile drag/resize stays responsive.
 */
export function useLiveMetrics() {
  const baseSecRef = useRef(19 * 3600 + 42 * 60 + 11);
  const tickCountRef = useRef(0);
  const [metrics, setMetrics] = useState<LiveMetrics>(INITIAL);
  const [traffic, setTraffic] = useState<TrafficPoint[]>(() => seedSeries(baseSecRef.current));

  const tick = useEffectEvent(() => {
    tickCountRef.current += 1;
    baseSecRef.current += 1;
    const nowSec = baseSecRef.current;

    startTransition(() => {
      setTraffic((pts) => {
        const last = pts[pts.length - 1];
        const requests = Math.round(walk(last.requests, 22, 240, 690));
        const p95 = Math.round(walk(last.p95, 8, 60, 320));
        const next = { time: fmtClock(nowSec), requests, p95 };
        return [...pts.slice(1), next];
      });
    });

    if (tickCountRef.current % KPI_EVERY === 0) {
      setMetrics((mtx) => ({
        throughput: walk(mtx.throughput, 0.18, 6.5, 9.8),
        throughputDelta: walk(mtx.throughputDelta, 0.6, 2, 18),
        activeUsers: Math.round(walk(mtx.activeUsers, 45, 11800, 13600)),
        activeUsersDelta: Math.round(walk(mtx.activeUsersDelta, 22, 120, 520)),
        errorRate: walk(mtx.errorRate, 0.05, 0.4, 1.2),
        powerDraw: walk(mtx.powerDraw, 0.04, 1.9, 2.45),
      }));
    }
  });

  useEffect(() => {
    const id = setInterval(tick, STREAM_MS);
    return () => clearInterval(id);
  }, []);

  return { metrics, traffic };
}
