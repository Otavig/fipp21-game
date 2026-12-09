import styles from "./FaixaRolante.module.css";

const FRASES = [
  "♠ Ás vale 1 ou 11",
  "♥ Figuras valem 10",
  "♦ Dealer para no 17",
  "♣ Estourou, perdeu",
  "♠ Blackjack paga 3:2",
  "♥ Empate devolve a aposta",
];


export default function FaixaRolante() {
  const lista = [...FRASES, ...FRASES];
  return (
    <div className={styles.faixa} aria-hidden="true">
      <div className={styles.trilho}>
        {lista.map((f, i) => (
          <span key={i} className={`display ${styles.item}`}>
            {f}
            <i />
          </span>
        ))}
      </div>
    </div>
  );
}
