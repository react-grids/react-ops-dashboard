import { useEffect, useRef } from 'react';
import { IgrTile } from 'igniteui-react';
import { IgrCategoryChart, IgrCategoryChartModule } from 'igniteui-react-charts';
import { IgrToolbar } from 'igniteui-react-layouts';
import type { TrafficPoint } from '../mock-data';
import { useTheme } from '../../theme/theme-provider';
import WidgetInfo from './widget-info';
import styles from '../overview.module.css';

// Charts require explicit module registration at module level.
IgrCategoryChartModule.register();

interface TrafficTrendProps {
  data: TrafficPoint[];
}

export default function TrafficTrend({ data }: TrafficTrendProps) {
  const { variant } = useTheme();
  const dark = variant === 'dark';
  const axis = dark ? '#8fa3bd' : '#5d6b80';
  const grid = dark ? 'rgba(140, 165, 200, 0.16)' : 'rgba(30, 42, 58, 0.10)';
  const fills = dark
    ? 'rgba(54, 189, 242, 0.24) rgba(196, 74, 214, 0.22)'
    : 'rgba(22, 147, 212, 0.20) rgba(178, 60, 203, 0.18)';
  const lines = dark ? '#36bdf2 #c44ad6' : '#1693d4 #b23ccb';

  const chartRef = useRef<IgrCategoryChart>(null);
  const toolbarRef = useRef<IgrToolbar>(null);

  // Link the companion toolbar to the chart once both refs exist.
  useEffect(() => {
    if (toolbarRef.current && chartRef.current) {
      toolbarRef.current.target = chartRef.current;
    }
  });

  return (
    <IgrTile colSpan={8} rowSpan={3}>
      <span slot="title">
        Traffic Trend
        <span className={styles.widgetSub}>Live stream · requests/min &amp; p95 (fictional)</span>
      </span>
      <WidgetInfo
        id="info-traffic"
        components={['IgrCategoryChart', 'IgrToolbar', 'IgrTile']}
        note="Real-time 90-point stream with a chart Toolbar (zoom / copy / analyze)."
      />

      <div className={styles.chartToolbar}>
        <IgrToolbar ref={toolbarRef} orientation="Horizontal" />
      </div>
      <div className={styles.chartContainer}>
        <IgrCategoryChart
          ref={chartRef}
          dataSource={data}
          chartType="Area"
          includedProperties={['time', 'requests', 'p95']}
          isHorizontalZoomEnabled={true}
          isVerticalZoomEnabled={false}
          isTransitionInEnabled={false}
          markerTypes="None"
          thickness={3}
          brushes={fills}
          outlines={lines}
          yAxisMinimumValue={0}
          yAxisLabelTextColor={axis}
          xAxisLabelTextColor={axis}
          yAxisMajorStroke={grid}
          yAxisMajorStrokeThickness={1}
          xAxisStroke={grid}
          xAxisInterval={15}
          computedPlotAreaMarginMode="Series"
        />
      </div>
    </IgrTile>
  );
}
