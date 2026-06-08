import { IgrTile, IgrAvatar, IgrIcon } from 'igniteui-react';
import styles from '../overview.module.css';

interface KpiTileProps {
  label: string;
  value: string;
  unit?: string;
  sub: string;
  positive?: boolean;
  icon: string;
  /** CSS color for the round status icon background. */
  iconColor: string;
  colSpan?: number;
}

/**
 * A compact KPI stat card rendered as an IgrTile so it participates in the
 * Tile Manager (drag via header). Maximize/fullscreen are disabled to keep
 * these small cards clean, matching the mockup.
 */
export default function KpiTile({
  label,
  value,
  unit,
  sub,
  positive,
  icon,
  iconColor,
  colSpan = 3,
}: KpiTileProps) {
  return (
    <IgrTile colSpan={colSpan} rowSpan={1} disableFullscreen disableMaximize>
      <span slot="title" className={styles.kpiTitle}>
        {label}
      </span>
      <IgrAvatar
        slot="actions"
        shape="circle"
        className={styles.kpiIcon}
        style={{ background: iconColor, boxShadow: `0 4px 14px ${iconColor}55` }}
      >
        <IgrIcon name={icon} collection="nebula" />
      </IgrAvatar>

      <div className={styles.kpiBody}>
        <div className={styles.kpiValue}>
          <b>{value}</b>
          {unit && <span className={styles.kpiUnit}>{unit}</span>}
        </div>
        <div className={`${styles.kpiSub} ${positive ? styles.kpiSubPositive : ''}`}>
          {sub}
        </div>
      </div>
    </IgrTile>
  );
}
