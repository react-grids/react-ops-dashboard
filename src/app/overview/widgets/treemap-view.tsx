import { IgrTile } from 'igniteui-react';
import { IgrTreemap, IgrTreemapModule } from 'igniteui-react-charts';
import { SERVICE_MAP, CATEGORY_COLORS } from '../mock-data';
import { useTheme } from '../../theme/theme-provider';
import WidgetInfo from './widget-info';
import styles from '../overview.module.css';

IgrTreemapModule.register();

// Group palette (categories appear in insertion order, matching this list).
const FILL_BRUSHES = CATEGORY_COLORS.map((c) => c.color).join(' ');

export default function TreemapView() {
  const { variant } = useTheme();
  const textColor = variant === 'dark' ? '#e8eef7' : '#1e2a3a';
  const outline = variant === 'dark' ? '#0c1f34' : '#ffffff';

  return (
    <IgrTile colSpan={12} rowSpan={3}>
      <span slot="title">
        Service Map
        <span className={styles.widgetSub}>Events by category → module · area = event count (fictional)</span>
      </span>
      <WidgetInfo
        id="info-treemap"
        components={['IgrTreemap', 'IgrTreemapNodeStyleMapping', 'IgrTile']}
        note="Treemap built from the Event Monitor data (hierarchical)."
      />

      <div className={styles.treemapWrap}>
        <IgrTreemap
          dataSource={SERVICE_MAP}
          parentIdMemberPath="parent"
          idMemberPath="name"
          labelMemberPath="name"
          valueMemberPath="value"
          rootTitle="Services"
          headerDisplayMode="Overlay"
          fillBrushes={FILL_BRUSHES}
          textColor={textColor}
          outline={outline}
          strokeThickness={1}
        />
      </div>
    </IgrTile>
  );
}
