
import notFoundSvg from "@/assets/404.svg";
import styles from "./NotFound.module.css";

export function NotFound() {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <img src={notFoundSvg} alt="404 - Página não encontrada" className={styles.image} />
        <p className={styles.subtitle}>Link não encontrado</p>
        <p className={styles.description}>
          O link que você está tentando acessar não existe, foi removido ou é
          uma URL inválida. Saiba mais em{" "}
          <a href="/" className={styles.backLink}>
            brev.ly
          </a>
        </p>
      </div>
    </div>
  );
}
