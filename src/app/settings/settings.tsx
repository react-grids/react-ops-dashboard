import {
  IgrButtonGroup,
  IgrToggleButton,
  IgrCard,
  IgrCardHeader,
  IgrCardContent,
  IgrIcon,
} from 'igniteui-react';
import { useTheme } from '../theme/theme-provider';
import styles from './settings.module.css';

export default function Settings() {
  const { variant, setVariant } = useTheme();

  return (
    <>
      <title>NEBULA OPS — Settings</title>
      <header className={styles.header}>
        <h1 className={styles.title}>Settings</h1>
        <div className={styles.sub}>Appearance & preferences</div>
      </header>

      <IgrCard className={styles.card}>
        <IgrCardHeader>
          <div slot="thumbnail" className={styles.thumb}>
            <IgrIcon name="settings" collection="nebula" />
          </div>
          <h3 slot="title">Theme</h3>
          <p slot="subtitle">Switch between Material Light and Material Dark</p>
        </IgrCardHeader>
        <IgrCardContent>
          <IgrButtonGroup selection="single" selectedItems={[variant]}>
            <IgrToggleButton value="light" onClick={() => setVariant('light')}>
              <span slot="prefix" className={styles.btnIcon}>
                <IgrIcon name="check" collection="nebula" />
              </span>
              <span>Material Light</span>
            </IgrToggleButton>
            <IgrToggleButton value="dark" onClick={() => setVariant('dark')}>
              <span slot="prefix" className={styles.btnIcon}>
                <IgrIcon name="check" collection="nebula" />
              </span>
              <span>Material Dark</span>
            </IgrToggleButton>
          </IgrButtonGroup>
          <p className={styles.note}>
            Current theme: <strong>Material {variant === 'dark' ? 'Dark' : 'Light'}</strong>.
            Powered by Ignite UI <code>configureTheme()</code>.
          </p>
        </IgrCardContent>
      </IgrCard>
    </>
  );
}
