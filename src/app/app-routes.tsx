import Overview from './overview/overview';
import Settings from './settings/settings';
import PlaceholderPage from './placeholder/placeholder-page';

/**
 * Routes render inside <AppShell/>'s <Outlet/>, so the left nav
 * stays mounted across navigation. Overview is the built dashboard;
 * the rest are functional placeholder routes.
 */
export const routes = [
  { index: true, element: <Overview />, text: 'Overview' },
  { path: 'analytics', element: <PlaceholderPage title="Analytics" />, text: 'Analytics' },
  { path: 'sensors', element: <PlaceholderPage title="Sensors" />, text: 'Sensors' },
  { path: 'alerts', element: <PlaceholderPage title="Alerts" />, text: 'Alerts' },
  { path: 'settings', element: <Settings />, text: 'Settings' },
];
