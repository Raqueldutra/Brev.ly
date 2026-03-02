import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "@/services/api";
import type { APIError } from "@/types/link.types";
import logoIcon from "@/assets/Logo_Icon.svg";
import styles from "./Redirect.module.css";

export function Redirect() {
  const { shortUrl } = useParams<{ shortUrl: string }>();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const hasRedirected = useRef(false);

  useEffect(() => {
    async function redirect() {
      if (!shortUrl) {
        navigate("/404");
        return;
      }

      if (hasRedirected.current) return;
      hasRedirected.current = true;

      try {
        // Buscar o link pela URL encurtada
        const link = await api.getLinkByShortUrl(shortUrl);

        // Incrementar contador antes de redirecionar
        await api.incrementAccess(link.id).catch((err) => {
          console.error("Erro ao incrementar contador:", err);
        });

        // Redirecionar para a URL original
        window.location.href = link.originalUrl;
      } catch (err) {
        const apiError = err as APIError;

        if (apiError.statusCode === 404) {
          navigate("/404");
        } else {
          setError(apiError.message || "Erro ao buscar link");
        }
      }
    }

    redirect();
  }, [shortUrl, navigate]);

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.errorBox}>
          <img src={logoIcon} alt="Brev.ly" className={styles.icon} />
          <h1 className={styles.errorTitle}>Erro ao redirecionar</h1>
          <p className={styles.errorMessage}>{error}</p>
          <a href="/" className={styles.backLink}>
            Acesse aqui
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
       <section className={styles.formSection}>
      <img src={logoIcon} alt="Brev.ly" className={styles.icon} />
      <p className={styles.loadingText}>Redirecionando...</p>
      <p className={styles.errorMessage}>
        O link será aberto automaticamente em alguns instantes.<br />
        Não foi redirecionado?{" "}
        <a href="/" className={styles.backLink}>
          Acesse aqui
        </a>
      </p>
      </section>
    </div>
  );
}
