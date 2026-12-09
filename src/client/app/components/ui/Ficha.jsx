import styles from "./Ficha.module.css";

const CORES = {
  10: ["#f5eedd", "#b9b09a"],
  25: ["#59f0d2", "#14907c"],
  50: ["#c9ff4f", "#7fae1c"],
  100: ["#1c1c1c", "#000000"],
  500: ["#e0b862", "#8a6a28"],
};


export default function Ficha({ valor, tamanho = 64, selecionada = false, onClick, desabilitada = false, titulo }) {
  const [claro, escuro] = CORES[valor] ?? CORES[10];
  const clara = valor === 10;
  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      className={`${styles.ficha} ${selecionada ? styles.selecionada : ""} ${clara ? styles.clara : ""}`}
      style={{ "--t": `${tamanho}px`, "--c1": claro, "--c2": escuro }}
      onClick={onClick}
      disabled={onClick ? desabilitada : undefined}
      title={titulo}
      aria-label={`Ficha de ${valor}`}
      type={onClick ? "button" : undefined}
    >
      <span className={styles.miolo}>{valor}</span>
    </Tag>
  );
}
