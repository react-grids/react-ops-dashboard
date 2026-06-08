import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { configureTheme } from 'igniteui-react';

export type ThemeVariant = 'light' | 'dark';

const STORAGE_KEY = 'nebula-ops.theme';

interface ThemeContextValue {
  variant: ThemeVariant;
  setVariant: (v: ThemeVariant) => void;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  variant: 'light',
  setVariant: () => {},
  toggle: () => {},
});

export const useTheme = () => useContext(ThemeContext);

/**
 * Drives the Material Light/Dark switch.
 * - `configureTheme('material', variant)` re-themes every Ignite component
 *   (including the grid) at runtime.
 * - `data-theme` on <html> flips our custom CSS tokens (page/panel/text colors).
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [variant, setVariant] = useState<ThemeVariant>(
    () => (localStorage.getItem(STORAGE_KEY) as ThemeVariant) || 'light',
  );

  useEffect(() => {
    configureTheme('material', variant);
    document.documentElement.setAttribute('data-theme', variant);
    localStorage.setItem(STORAGE_KEY, variant);
  }, [variant]);

  // React 19: render the context directly as a provider
  return (
    <ThemeContext value={{ variant, setVariant, toggle: () => setVariant(variant === 'light' ? 'dark' : 'light') }}>
      {children}
    </ThemeContext>
  );
}
