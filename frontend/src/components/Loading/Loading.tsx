import styles from './Loading.module.css';

export interface LoadingProps {
  size?: 'small' | 'medium' | 'large';
}

export function Loading({ size = 'medium' }: LoadingProps) {
  return (
    <div className={styles.container}>
      <div className={`${styles.spinner} ${styles[size]}`} role="status" aria-label="Carregando">
        <span className="sr-only">Carregando...</span>
      </div>
    </div>
  );
}
