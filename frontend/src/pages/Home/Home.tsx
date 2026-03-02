import { useState, FormEvent } from "react";
import { Button } from "@/components/Button/Button";
import { Input } from "@/components/Input/Input";
import { LinkCard } from "@/components/LinkCard/LinkCard";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { Loading } from "@/components/Loading/Loading";
import { useLinks } from "@/hooks/useLinks";
import logoSvg from "@/assets/Logo.svg";
import styles from "./Home.module.css";

export function Home() {
  const { links, loading, error, createLink, deleteLink, exportLinks } =
    useLinks();

  const [originalUrl, setOriginalUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [formErrors, setFormErrors] = useState({
    originalUrl: "",
    shortUrl: "",
  });
  const [isCreating, setIsCreating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Reset errors
    setFormErrors({ originalUrl: "", shortUrl: "" });

    // Simple validation
    if (!originalUrl.trim()) {
      setFormErrors((prev) => ({
        ...prev,
        originalUrl: "Informe uma url válida.",
      }));
      return;
    }

    if (!shortUrl.trim()) {
      setFormErrors((prev) => ({
        ...prev,
        shortUrl: "Informe uma url minúscula e sem espaço/caracter especial.",
      }));
      return;
    }

    const trimmedUrl = originalUrl.trim();
    const normalizedUrl =
      trimmedUrl.startsWith("http://") || trimmedUrl.startsWith("https://")
        ? trimmedUrl
        : `https://${trimmedUrl}`;

    setIsCreating(true);
    const result = await createLink({ originalUrl: normalizedUrl, shortUrl: shortUrl.trim() });
    setIsCreating(false);

    if (result.success) {
      setOriginalUrl("");
      setShortUrl("");
    } else if (result.fieldErrors && result.fieldErrors.length > 0) {
      const errors = { originalUrl: "", shortUrl: "" };
      for (const detail of result.fieldErrors) {
        if (detail.field === "originalUrl") errors.originalUrl = detail.message;
        if (detail.field === "shortUrl") errors.shortUrl = detail.message;
      }
      setFormErrors(errors);
    } else {
      setFormErrors((prev) => ({
        ...prev,
        shortUrl: result.error || "Erro ao criar link",
      }));
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    const result = await exportLinks();
    setIsExporting(false);

    if (result.success && result.url) {
      window.open(result.url, "_blank");
    } else {
      alert(result.error || "Erro ao exportar links");
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <img src={logoSvg} alt="Brev.ly" className={styles.logo} />
      </header>

      <div className={styles.content}>
      <section className={styles.formSection}>
        <form className={styles.form} onSubmit={handleSubmit}>
          <h2 className={styles.sectionTitle}>Novo link</h2>
          <div className={styles.formRow}>
            <Input
              label="LINK ORIGINAL"
              placeholder="www.exemplo.com.br"
              value={originalUrl}
              onChange={(e) => setOriginalUrl(e.target.value)}
              error={formErrors.originalUrl}
            />
          </div>

          <div className={styles.formRow}>
            <Input
              label="LINK ENCURTADO"
              placeholder="meu-link"
              prefix="brev.ly/"
              value={shortUrl}
              onChange={(e) => setShortUrl(e.target.value)}
              error={formErrors.shortUrl}
            />
          </div>

          <Button type="submit" loading={isCreating}>
            Salvar link
          </Button>
        </form>
      </section>

      <section className={styles.linksSection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Meus Links</h2>
          <Button
            variant="ghost"
            onClick={handleExport}
            loading={isExporting}
            disabled={links.length === 0}
            className={styles.exportButton}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Baixar CSV
          </Button>
        </div>

        {loading ? (
          <Loading />
        ) : error ? (
          <div className={styles.error}>{error}</div>
        ) : links.length === 0 ? (
          <EmptyState
            description="AINDA NÃO EXISTEM LINKS CADASTRADOS"
          />
        ) : (
          links.map((link) => (
            <LinkCard
              key={link.id}
              id={link.id}
              originalUrl={link.originalUrl}
              shortUrl={link.shortUrl}
              accessCount={link.accessCount}
              createdAt={link.createdAt}
              onDelete={deleteLink}
            />
          ))
        )}
      </section>
      </div>
    </div>
  );
}
