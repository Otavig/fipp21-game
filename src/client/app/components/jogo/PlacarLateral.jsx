import NumeroAnimado from "@/app/components/ui/NumeroAnimado";
import styles from "./PlacarLateral.module.css";


export default function PlacarLateral({ jogadores }) {
  const ordenados = [...jogadores].sort((a, b) => b.saldo - a.saldo);

  return (
    <aside className={`vidro ${styles.placar}`} aria-label="Placar da mesa">
      <h4 className="display">Placar</h4>
      <ol>
        {ordenados.map((j, i) => (
          <li key={j.id} className={j.eu ? styles.eu : ""}>
            <span className={styles.pos}>{i + 1}</span>
            <span className={styles.nome}>{j.nome}</span>
            <b><NumeroAnimado valor={j.saldo} /></b>
          </li>
        ))}
      </ol>
    </aside>
  );
}
