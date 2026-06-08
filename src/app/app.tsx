import { ThemeProvider } from './theme/theme-provider';
import AppShell from './layout/app-shell';

export default function App() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  );
}
