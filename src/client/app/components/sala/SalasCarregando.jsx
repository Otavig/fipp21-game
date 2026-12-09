import styles from "./SalasCarregando.module.css";


export default function SalasCarregando({ quantidade = 3 }) {
  return (
    <div className={styles.grade} aria-busy="true" aria-label="Carregando salas">
      {Array.from({ length: quantidade }, (_, i) => (
        <div key={i} className={styles.sombra} style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </div>
  );
}
