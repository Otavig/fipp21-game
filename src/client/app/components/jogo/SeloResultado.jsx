import { moeda } from "@/app/lib/format";
import styles from "./SeloResultado.module.css";

const TEXTOS = {
  blackjack: "Blackjack",
  venceu: "Venceu",
  empate: "Empate",
  perdeu: "Perdeu",
  estourou: "Estourou",
};


export default function SeloResultado({ status, ganho }) {
  const texto = TEXTOS[status];
  if (!texto) return null;

  const sinal = ganho > 0 ? "+" : ganho < 0 ? "−" : "";

  return (
    <div className={`${styles.selo} ${styles[status]}`}>
      <span className="display">{texto}</span>
      {status !== "empate" && ganho !== 0 && <b>{sinal}{moeda(Math.abs(ganho))}</b>}
    </div>
  );
}
