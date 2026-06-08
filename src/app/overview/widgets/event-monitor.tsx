import { useEffect, useRef } from 'react';
import { IgrTile, IgrIcon } from 'igniteui-react';
import {
  IgrGrid,
  IgrColumn,
  IgrColumnGroup,
  IgrGridToolbar,
  IgrGridToolbarActions,
  IgrGridToolbarTitle,
  IgrGridToolbarPinning,
  IgrGridToolbarHiding,
  IgrGridToolbarExporter,
} from 'igniteui-react-grids';
import { IgrSparkline } from 'igniteui-react-charts';
import { EVENT_LOG, type EventState } from '../mock-data';
import WidgetInfo from './widget-info';
import styles from '../overview.module.css';

const STATE_COLORS: Record<EventState, { bg: string; fg: string }> = {
  OK: { bg: 'rgba(24, 172, 121, 0.16)', fg: '#0f8a5f' },
  SYNC: { bg: 'rgba(22, 147, 212, 0.16)', fg: '#1278b0' },
  INFO: { bg: 'rgba(109, 87, 224, 0.16)', fg: '#5a45c8' },
  WARN: { bg: 'rgba(232, 146, 15, 0.18)', fg: '#bd7305' },
  ERROR: { bg: 'rgba(224, 85, 106, 0.18)', fg: '#cf3a52' },
};

const CATEGORY_ICON: Record<string, string> = {
  Gateway: 'gateway',
  Compute: 'compute',
  Storage: 'storage',
  Network: 'pulse',
  Security: 'alerts',
  Realtime: 'sensors',
};

/* ---- Cell templates (ctx typed loosely; the grid passes a cell context) ---- */

const moduleTemplate = (ctx: any) => {
  const data = ctx?.cell?.row?.data ?? {};
  const icon = CATEGORY_ICON[data.category] ?? 'pulse';
  return (
    <span className={styles.moduleCell}>
      <span className={styles.moduleIcon}>
        <IgrIcon name={icon} collection="nebula" />
      </span>
      {ctx?.cell?.value}
    </span>
  );
};

const stateTemplate = (ctx: any) => {
  const value = ctx?.cell?.value as EventState;
  const c = STATE_COLORS[value] ?? STATE_COLORS.INFO;
  return (
    <span className={styles.statePill} style={{ background: c.bg, color: c.fg }}>
      {value}
    </span>
  );
};

const latencyTemplate = (ctx: any) => {
  const v = Number(ctx?.cell?.value ?? 0);
  const cls = v >= 180 ? styles.latHigh : v >= 90 ? styles.latMid : styles.latLow;
  return <span className={cls}>{v} ms</span>;
};

const loadTemplate = (ctx: any) => {
  const v = Number(ctx?.cell?.value ?? 0);
  const color = v >= 80 ? '#e0556a' : v >= 55 ? '#e8920f' : '#18ac79';
  return (
    <span className={styles.loadCell}>
      <span className={styles.loadBar}>
        <span className={styles.loadFill} style={{ width: `${v}%`, background: color }} />
      </span>
      <span className={styles.loadVal}>{v}%</span>
    </span>
  );
};

const trendTemplate = (ctx: any) => {
  const arr: number[] = ctx?.cell?.value ?? [];
  const data = arr.map((v) => ({ v }));
  return (
    <span className={styles.sparkCell}>
      <IgrSparkline
        dataSource={data}
        valueMemberPath="v"
        displayType="Area"
        brush="rgba(22, 147, 212, 0.25)"
        lineThickness={1.5}
        markerBrush="#1693d4"
      />
    </span>
  );
};

export default function EventMonitor() {
  const gridRef = useRef<IgrGrid>(null);

  // Group by event category (Activity-Monitor style sections).
  useEffect(() => {
    const g = gridRef.current;
    if (!g) return;
    (g as any).groupingExpressions = [{ dir: 1, fieldName: 'category', ignoreCase: false }];
  }, []);

  return (
    <IgrTile colSpan={8} rowSpan={3}>
      <span slot="title">
        Event Monitor
        <span className={styles.widgetSub}>Recent events (fictional)</span>
      </span>
      <WidgetInfo
        id="info-events"
        components={[
          'IgrGrid',
          'IgrColumn',
          'IgrColumnGroup',
          'IgrGridToolbar',
          'IgrSparkline',
          'IgrIcon',
        ]}
        note="Grouped, pinned, column groups + per-row sparkline."
      />

      <div className={styles.gridWrap}>
        <IgrGrid
          ref={gridRef}
          className="neb-grid"
          data={EVENT_LOG}
          primaryKey="id"
          autoGenerate={false}
          allowFiltering={true}
          filterMode="excelStyleFilter"
          moving={true}
        >
          <IgrGridToolbar>
            <IgrGridToolbarTitle>Events</IgrGridToolbarTitle>
            <IgrGridToolbarActions>
              <IgrGridToolbarPinning />
              <IgrGridToolbarHiding />
              <IgrGridToolbarExporter exportExcel={true} ></IgrGridToolbarExporter>
            </IgrGridToolbarActions>
          </IgrGridToolbar>

          <IgrColumn field="category" header="Category" hidden={true} groupable={true} />
          <IgrColumn
            field="module"
            header="Module"
            width="220px"
            pinned={true}
            sortable={true}
            bodyTemplate={moduleTemplate}
          />
          <IgrColumn field="message" header="Message" sortable={true} />
          <IgrColumn
            field="state"
            header="State"
            width="110px"
            sortable={true}
            groupable={true}
            bodyTemplate={stateTemplate}
          />
          <IgrColumnGroup header="Telemetry">
            <IgrColumn
              field="latencyMs"
              header="Latency"
              width="110px"
              dataType="number"
              sortable={true}
              bodyTemplate={latencyTemplate}
            />
            <IgrColumn field="load" header="Load" width="150px" bodyTemplate={loadTemplate} />
            <IgrColumn field="trend" header="Trend" width="150px" bodyTemplate={trendTemplate} />
          </IgrColumnGroup>
          <IgrColumn field="time" header="Time" width="120px" sortable={true} />
        </IgrGrid>
      </div>
    </IgrTile>
  );
}
