import styles from "./Comemoracao.module.css";


const MOEDAS = Array.from({ length: 28 }, (_, i) => ({
  esquerda: (i * 53 + 7) % 100,
  atraso: (i % 9) * 0.12,
  duracao: 1.8 + ((i * 7) % 10) / 8,
  tamanho: 14 + ((i * 5) % 14),
  giro: ((i * 97) % 360) - 180,
}));

export default function Comemoracao({ ouro = false }) {
  return (
    <div className={`${styles.chuva} ${ouro ? styles.ouro : ""}`} aria-hidden="true">
      {MOEDAS.map((m, i) => (
        <span
          key={i}
          style={{
            left: `${m.esquerda}%`,
            width: m.tamanho,
            height: m.tamanho,
            animationDelay: `${m.atraso}s`,
            animationDuration: `${m.duracao}s`,
            "--giro": `${m.giro}deg`,
          }}
        />
      ))}
    </div>
  );
}
