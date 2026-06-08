import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from './app/app';
import { routes } from "./app/app-routes";
import 'react-app-polyfill/ie11';

// Ignite UI theme CSS (Material Light) — required for components & the data grid to render styled.
import 'igniteui-webcomponents/themes/light/material.css';
import 'igniteui-react-grids/grids/themes/light/material.css';
// App theme overrides + icon set (side-effect import registers the icons).
import './app/theme.css';
import { registerDashboardIcons } from './app/icons';
import {
  IgrSparklineModule,
  IgrTreemapModule,
  IgrCategoryChartToolbarModule,
} from 'igniteui-react-charts';
import { IgrToolbarModule } from 'igniteui-react-layouts';

registerDashboardIcons();
IgrSparklineModule.register();
IgrTreemapModule.register();
// Chart toolbar (companion toolbar from igniteui-react-layouts + chart integration module)
IgrToolbarModule.register();
IgrCategoryChartToolbarModule.register();

const basename = import.meta.env.VITE_BASENAME || '/';

/** Required in IE11 for Charts */
Number.isNaN = Number.isNaN || function(value) {
  return value !== value;
}

const router = createBrowserRouter([
  {
    element: <App />,
    children: [...routes]
  }
],
{
  basename: basename
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)
