import styles from "./TituloPagina.module.css";


export default function TituloPagina({ sobre, titulo, destaque, children }) {
  return (
    <div className={styles.titulo}>
      <div>
        {sobre && <span className={styles.sobre}>{sobre}</span>}
        <h1 className="display">
          {titulo} {destaque && <em>{destaque}</em>}
        </h1>
      </div>
      {children && <div className={styles.acoes}>{children}</div>}
    </div>
  );
}
