import { useLocation, useNavigate } from 'react-router-dom';
import {
  IgrNavDrawer,
  IgrNavDrawerItem,
  IgrAvatar,
  IgrIcon,
  IgrIconButton,
  IgrLinearProgress,
  IgrBadge,
} from 'igniteui-react';
import styles from './app-shell.module.css';

interface SideNavProps {
  open: boolean;
  onToggle: () => void;
}

interface NavEntry {
  label: string;
  icon: string;
  path: string;
  live?: boolean;
}

const ENTRIES: NavEntry[] = [
  { label: 'Overview', icon: 'dashboard', path: '/', live: true },
  { label: 'Analytics', icon: 'analytics', path: '/analytics' },
  { label: 'Sensors', icon: 'sensors', path: '/sensors' },
  { label: 'Alerts', icon: 'alerts', path: '/alerts' },
  { label: 'Settings', icon: 'settings', path: '/settings' },
];

export default function SideNav({ open, onToggle }: SideNavProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <IgrNavDrawer position="relative" open={open}>
      {/* Brand */}
      <div className={styles.brand}>
        <IgrAvatar shape="circle" className={styles.brandMark}>
          <IgrIcon name="add" collection="nebula" />
        </IgrAvatar>
        <div className={styles.brandText}>
          <span className={styles.brandName}>NEBULA OPS</span>
          <span className={styles.brandSub}>Device Dashboard v1.0</span>
        </div>
        <IgrIconButton
          variant="flat"
          name="menu_open"
          collection="nebula"
          aria-label="Collapse navigation"
          className={styles.collapseBtn}
          onClick={onToggle}
        />
      </div>

      <div className={styles.menuLabel}>Menu</div>

      {/* Menu items */}
      {ENTRIES.map((entry) => {
        const active = pathname === entry.path;
        return (
          <IgrNavDrawerItem
            key={entry.path}
            active={active}
            onClick={() => navigate(entry.path)}
          >
            <div slot="icon">
              <IgrIcon name={entry.icon} collection="nebula" />
            </div>
            <span slot="content" className={styles.navItemContent}>
              <span>{entry.label}</span>
              {entry.live && <IgrBadge variant="info" className={styles.liveBadge}>LIVE</IgrBadge>}
            </span>
          </IgrNavDrawerItem>
        );
      })}

      <div className={styles.spacer} />

      {/* System status footer */}
      <div className={styles.status}>
        <div className={styles.statusTitle}>System Status</div>

        <div className={styles.statusRow}>
          <div className={styles.statusRowHead}>
            <span>Network</span>
            <span>75%</span>
          </div>
          <IgrLinearProgress value={75} hideLabel={true} />
        </div>

        <div className={styles.statusRow}>
          <div className={styles.statusRowHead}>
            <span>Sync</span>
            <span>60%</span>
          </div>
          <IgrLinearProgress value={60} hideLabel={true} />
        </div>

        <div className={styles.statusMeta}>
          Last ping: 00:00:07
          <br />
          Node: AMS-EU-14
        </div>
      </div>
    </IgrNavDrawer>
  );
}
