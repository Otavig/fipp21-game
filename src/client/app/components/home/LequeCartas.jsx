import { imagemCarta } from "@/app/lib/cartas";
import Ficha from "@/app/components/ui/Ficha";
import styles from "./LequeCartas.module.css";


const LEQUE = [
  { codigo: "0D", rot: -34, x: -120, y: 30 },
  { codigo: "JC", rot: -17, x: -62, y: 6 },
  { codigo: "QH", rot: 0, x: 0, y: -8 },
  { codigo: "KS", rot: 17, x: 62, y: 6 },
  { codigo: "AS", rot: 34, x: 120, y: 30 },
];

export default function LequeCartas() {
  return (
    <div className={styles.palco} aria-hidden="true">
      <div className={styles.aura} />
      <div className={styles.orbita}>
        <span className={styles.fichaOrbita} style={{ "--a": "0deg" }}><Ficha valor={500} tamanho={54} /></span>
        <span className={styles.fichaOrbita} style={{ "--a": "120deg" }}><Ficha valor={50} tamanho={44} /></span>
        <span className={styles.fichaOrbita} style={{ "--a": "240deg" }}><Ficha valor={25} tamanho={48} /></span>
      </div>

      {LEQUE.map((c, i) => (
        <div
          key={c.codigo}
          className={styles.carta}
          style={{ "--rot": `${c.rot}deg`, "--x": `${c.x}px`, "--y": `${c.y}px`, "--i": i }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imagemCarta(c.codigo)} alt="" draggable={false} />
        </div>
      ))}

      <div className={`display ${styles.selo}`}>
        <span>Blackjack</span>
        <strong>3 : 2</strong>
      </div>
    </div>
  );
}
