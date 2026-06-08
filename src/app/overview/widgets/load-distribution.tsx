import { IgrTile } from 'igniteui-react';
import {
  IgrDoughnutChart,
  IgrRingSeries,
  IgrDoughnutChartModule,
  IgrRingSeriesModule,
} from 'igniteui-react-charts';
import { LOAD_DISTRIBUTION, LOAD_TOTAL_UTILIZATION } from '../mock-data';
import { useTheme } from '../../theme/theme-provider';
import WidgetInfo from './widget-info';
import styles from '../overview.module.css';

// Register donut + ring series modules at module level.
IgrDoughnutChartModule.register();
IgrRingSeriesModule.register();

const BRUSHES = LOAD_DISTRIBUTION.map((s) => s.color).join(' ');

export default function LoadDistribution() {
  const { variant } = useTheme();
  const sliceOutline = variant === 'dark' ? '#111f33' : '#ffffff';
  const legendSlices = LOAD_DISTRIBUTION.filter((s) => s.category !== 'Idle');

  return (
    <IgrTile colSpan={4} rowSpan={3}>
      <span slot="title">
        Load Distribution
        <span className={styles.widgetSub}>Service share (fictional)</span>
      </span>
      <WidgetInfo id="info-load" components={['IgrDoughnutChart', 'IgrRingSeries', 'IgrTile']} />

      <div className={styles.donutWrap}>
        <div className={styles.donutChartArea}>
          <IgrDoughnutChart
            innerExtent={0.7}
            allowSliceSelection={false}
            allowSliceExplosion={false}
          >
            <IgrRingSeries
              name="load"
              dataSource={LOAD_DISTRIBUTION}
              valueMemberPath="value"
              radiusFactor={0.92}
              startAngle={-90}
              brushes={BRUSHES}
              outlines={sliceOutline}
            />
          </IgrDoughnutChart>

          <div className={styles.donutCenter}>
            <span className={styles.donutCenterValue}>{LOAD_TOTAL_UTILIZATION}%</span>
            <span className={styles.donutCenterLabel}>utilization</span>
          </div>
        </div>

        <div className={styles.legend}>
          {legendSlices.map((s) => (
            <div key={s.category} className={styles.legendRow}>
              <span className={styles.legendDot} style={{ background: s.color }} />
              <span className={styles.legendName}>{s.category}</span>
              <span className={styles.legendValue}>{s.value}%</span>
            </div>
          ))}
        </div>
      </div>
    </IgrTile>
  );
}
