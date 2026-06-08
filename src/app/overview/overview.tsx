import { useEffect, useRef } from 'react';
import {
  IgrTileManager,
  IgrInput,
  IgrButton,
  IgrIcon,
} from 'igniteui-react';
import { useLiveMetrics } from './use-live-metrics';
import KpiTile from './widgets/kpi-tile';
import TrafficTrend from './widgets/traffic-trend';
import LoadDistribution from './widgets/load-distribution';
import EventMonitor from './widgets/event-monitor';
import SensorBlocks from './widgets/sensor-blocks';
import TreemapView from './widgets/treemap-view';
import styles from './overview.module.css';

const LAYOUT_KEY = 'nebula-ops.tile-layout';

export default function Overview() {
  const { metrics, traffic } = useLiveMetrics();
  const managerRef = useRef<IgrTileManager>(null);

  // Restore a saved layout on mount; persist on unload (drag/resize survive reload).
  useEffect(() => {
    const manager = managerRef.current;
    if (!manager) return;

    const saved = localStorage.getItem(LAYOUT_KEY);
    if (saved) {
      try {
        manager.loadLayout(saved);
      } catch {
        /* ignore malformed saved layout */
      }
    }

    const persist = () => {
      try {
        localStorage.setItem(LAYOUT_KEY, manager.saveLayout());
      } catch {
        /* ignore */
      }
    };
    window.addEventListener('beforeunload', persist);
    return () => {
      persist();
      window.removeEventListener('beforeunload', persist);
    };
  }, []);

  return (
    <>
      {/* React 19: document metadata rendered in-component */}
      <title>NEBULA OPS — Instrument Panel</title>

      <header className={styles.header}>
        <div>
          <h1 className={styles.headerTitle}>Instrument Panel</h1>
          <div className={styles.headerSub}>Fictional metrics • Dark-blue gradient UI</div>
        </div>
        <div className={styles.headerActions}>
          <IgrInput
            className={styles.search}
            placeholder="Search modules, logs, IDs"
            aria-label="Search modules, logs, IDs"
          >
            <IgrIcon slot="prefix" name="search" collection="nebula" />
          </IgrInput>
          <IgrButton variant="contained" className="neb-primary-btn">
            <span>RUN DIAGNOSTIC</span>
          </IgrButton>
        </div>
      </header>

      <IgrTileManager
        ref={managerRef}
        className={styles.board}
        columnCount={12}
        minColumnWidth="64px"
        gap="16px"
        minRowHeight="116px"
        dragMode="tile-header"
        resizeMode="hover"
      >
        <KpiTile
          label="Throughput"
          value={metrics.throughput.toFixed(2)}
          unit="Gb/s"
          sub={`+${metrics.throughputDelta.toFixed(1)}% vs prev. hour`}
          positive
          icon="add"
          iconColor="#1693d4"
        />
        <KpiTile
          label="Active Users"
          value={metrics.activeUsers.toLocaleString()}
          sub={`+${metrics.activeUsersDelta} in last 10 min`}
          positive
          icon="users"
          iconColor="#b23ccb"
        />
        <KpiTile
          label="Error Rate"
          value={metrics.errorRate.toFixed(2)}
          unit="%"
          sub="Stable (24h avg: 0.78%)"
          icon="check"
          iconColor="#18ac79"
        />
        <KpiTile
          label="Power Draw"
          value={metrics.powerDraw.toFixed(2)}
          unit="kW"
          sub="Peak: 2.41 kW · Temp OK"
          icon="bolt"
          iconColor="#e8920f"
        />

        <TrafficTrend data={traffic} />
        <LoadDistribution />
        <EventMonitor />
        <SensorBlocks />
        <TreemapView />
      </IgrTileManager>
    </>
  );
}
