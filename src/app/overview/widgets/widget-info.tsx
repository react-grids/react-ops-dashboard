import { useState } from 'react';
import { IgrIcon, IgrTooltip } from 'igniteui-react';
import styles from '../overview.module.css';

interface WidgetInfoProps {
  /** Unique id (kept for accessibility / stable identity). */
  id: string;
  /** Ignite UI component names used by this widget. */
  components: string[];
  note?: string;
}

/**
 * An info affordance placed in a tile's header (`slot="actions"`) with an
 * IgrTooltip that lists which Ignite UI for React components power the widget.
 *
 * The tooltip is anchored by *element reference* (not an id string) — inside
 * the Tile Manager's slotted/shadow context, id-based anchor resolution
 * (`getRootNode().getElementById`) can fail, so we pass the element directly.
 */
export default function WidgetInfo({ id, components, note }: WidgetInfoProps) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  return (
    <>
      <span slot="actions" id={id} ref={setAnchorEl} className={styles.infoIcon}>
        <IgrIcon name="info" collection="nebula" />
      </span>
      {anchorEl && (
        <IgrTooltip anchor={anchorEl} placement="bottom-end" className={styles.infoTooltip}>
          <div className={styles.infoTip}>
            <div className={styles.infoTipHead}>Ignite UI components</div>
            <ul className={styles.infoTipList}>
              {components.map((c) => (
                <li key={c}>
                  <code>{c}</code>
                </li>
              ))}
            </ul>
            {note && <div className={styles.infoTipNote}>{note}</div>}
          </div>
        </IgrTooltip>
      )}
    </>
  );
}
