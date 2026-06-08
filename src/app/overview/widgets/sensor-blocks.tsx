import { IgrTile, IgrLinearProgress } from 'igniteui-react';
import { SENSOR_ZONES } from '../mock-data';
import WidgetInfo from './widget-info';
import styles from '../overview.module.css';

export default function SensorBlocks() {
  return (
    <IgrTile colSpan={4} rowSpan={3}>
      <span slot="title">
        Sensor Blocks
        <span className={styles.widgetSub}>Health by zone (fictional)</span>
      </span>
      <WidgetInfo id="info-sensors" components={['IgrLinearProgress', 'IgrTile']} />

      <div className={styles.sensors}>
        {SENSOR_ZONES.map((zone) => (
          <div key={zone.zone} className={styles.sensorRow}>
            <span className={styles.sensorLabel}>{zone.zone}</span>
            <IgrLinearProgress value={zone.value} hideLabel={true} />
            <span className={styles.sensorValue}>{zone.value}%</span>
          </div>
        ))}

        <div className={styles.sensorFooter}>
          <span>
            Uptime: <b>99.92%</b>
          </span>
          <span>
            Temp: <b>42.1°C</b>
          </span>
        </div>
      </div>
    </IgrTile>
  );
}
