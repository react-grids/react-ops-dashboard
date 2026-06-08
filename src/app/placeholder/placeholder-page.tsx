import { IgrIcon, IgrButton } from 'igniteui-react';
import { useNavigate } from 'react-router-dom';
import styles from './placeholder-page.module.css';

interface PlaceholderPageProps {
  title: string;
}

export default function PlaceholderPage({ title }: PlaceholderPageProps) {
  const navigate = useNavigate();
  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <div className={styles.icon}>
          <IgrIcon name="pulse" collection="nebula" />
        </div>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.sub}>This module is coming soon.</p>
        <IgrButton variant="outlined" onClick={() => navigate('/')}>
          <span>Back to Overview</span>
        </IgrButton>
      </div>
    </div>
  );
}
