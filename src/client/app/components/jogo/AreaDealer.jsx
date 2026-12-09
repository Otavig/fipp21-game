import MaoCartas from "@/app/components/jogo/MaoCartas";
import styles from "./AreaDealer.module.css";

export default function AreaDealer({ cartas, ativo }) {
  return (
    <div className={`${styles.dealer} ${ativo ? styles.ativo : ""}`}>
      <div className={styles.placa}>
        <i />
        <span className="display">Crupiê</span>
        <i />
      </div>
      <MaoCartas cartas={cartas} />
    </div>
  );
}
