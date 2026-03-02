import { useState } from 'react';
import styles from './LinkCard.module.css';

export interface LinkCardProps {
  id: string;
  originalUrl: string;
  shortUrl: string;
  accessCount: number;
  createdAt: string;
  onDelete: (id: string) => Promise<void>;
}

export function LinkCard({
  id,
  originalUrl,
  shortUrl,
  accessCount,
  onDelete,
}: LinkCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  const shortLink = `brev.ly/${shortUrl}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortLink);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Erro ao copiar:', err);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Você realmente quer apagar o link ${shortUrl}?`)) {
      setIsDeleting(true);
      try {
        await onDelete(id);
      } catch (err) {
        console.error('Erro ao deletar:', err);
        setIsDeleting(false);
      }
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.topRow}>
        <a
          href={`${import.meta.env.VITE_FRONTEND_URL}/${shortUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.shortUrl}
        >
          {shortLink}
        </a>

        <div className={styles.accessAndActions}>
          <span className={styles.accessCount}>
            {accessCount} {accessCount === 1 ? 'acesso' : 'acessos'}
          </span>

          <button
            className={`${styles.iconButton} ${copySuccess ? styles.iconButtonSuccess : ''}`}
            onClick={handleCopy}
            title={copySuccess ? 'Copiado!' : 'Copiar link'}
            disabled={copySuccess}
          >
            {copySuccess ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            )}
          </button>

          <button
            className={`${styles.iconButton} ${styles.iconButtonDanger}`}
            onClick={handleDelete}
            title="Deletar link"
            disabled={isDeleting}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
          </button>
        </div>
      </div>

      <span className={styles.originalUrl}>{originalUrl}</span>
    </div>
  );
}
