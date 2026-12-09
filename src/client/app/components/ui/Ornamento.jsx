import styles from "./Ornamento.module.css";


export default function Ornamento({ texto }) {
  return (
    <div className={styles.ornamento} role="separator">
      <span className={styles.linha} />
      <span className={styles.losango} />
      {texto && <span className={`display ${styles.texto}`}>{texto}</span>}
      {texto && <span className={styles.losango} />}
      <span className={styles.linha} />
    </div>
  );
}
