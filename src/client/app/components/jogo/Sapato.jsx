import { IMG_VERSO } from "@/app/lib/cartas";
import styles from "./Sapato.module.css";


export default function Sapato({ baralho }) {
  const restantes = baralho?.restantes ?? 52;

  return (
    <div className={styles.sapato} title="Baralho novo a cada rodada">
      <div className={styles.pilha}>
        {[0, 1, 2, 3].map((i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} src={IMG_VERSO} alt="" style={{ "--i": i }} draggable={false} />
        ))}
      </div>
      <span className={styles.contagem}>
        <b>{restantes}</b> cartas
      </span>
      {baralho?.origem === "local" && <em className={styles.aviso}>baralho local</em>}
    </div>
  );
}
