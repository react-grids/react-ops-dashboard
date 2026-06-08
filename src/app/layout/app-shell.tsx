import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { IgrIconButton } from 'igniteui-react';
import SideNav from './side-nav';
import styles from './app-shell.module.css';

/**
 * App chrome: collapsible left navigation + routed content area.
 * The <Outlet/> renders the active page (Overview / placeholders).
 */
export default function AppShell() {
  const [navOpen, setNavOpen] = useState(true);

  return (
    <div className={`${styles.shell} ${navOpen ? '' : styles.collapsed}`}>
      <SideNav open={navOpen} onToggle={() => setNavOpen((o) => !o)} />

      {/* Floating re-open button, shown only when the nav is collapsed */}
      {!navOpen && (
        <IgrIconButton
          variant="contained"
          name="menu"
          collection="nebula"
          aria-label="Open navigation"
          className={`neb-fab ${styles.reopenBtn}`}
          onClick={() => setNavOpen(true)}
        />
      )}

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
