import { IMG_VERSO } from "@/app/lib/cartas";
import styles from "./CartaJogo.module.css";



export default function CartaJogo({ carta, indice = 0, destaque = false }) {
  return (
    <div className={`${styles.carta} ${destaque ? styles.destaque : ""}`} style={{ "--i": indice }}>
      <div className={`${styles.giro} ${carta.visivel ? "" : styles.virada}`}>
        {/* eslint-disable @next/next/no-img-element */}
        <img className={styles.frente} src={carta.imagem || IMG_VERSO} alt={carta.visivel ? carta.codigo : "Carta virada"} draggable={false} />
        <img className={styles.verso} src={IMG_VERSO} alt="" draggable={false} />
        {/* eslint-enable @next/next/no-img-element */}
      </div>
    </div>
  );
}
