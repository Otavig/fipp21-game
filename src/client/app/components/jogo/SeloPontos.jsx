import { pontuar } from "@/app/lib/blackjack";
import styles from "./SeloPontos.module.css";


export default function SeloPontos({ cartas, escondida = false }) {
  if (cartas.length === 0) return null;

  const { total, suave } = pontuar(cartas, { somenteVisiveis: true });
  const estado = total > 21 ? "estouro" : total === 21 ? "vinteum" : total >= 17 ? "alto" : "normal";

  return (
    <div className={`${styles.selo} ${styles[estado]}`} aria-label={`${total} pontos`}>
      <span key={total} className={styles.numero}>{total}</span>
      {escondida && <span className={styles.mais}>+?</span>}
      {suave && !escondida && total < 21 && <small>suave</small>}
    </div>
  );
}
