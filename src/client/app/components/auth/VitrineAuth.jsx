import { imagemCarta, IMG_VERSO } from "@/app/lib/cartas";
import styles from "./VitrineAuth.module.css";


const CARTAS = [
  { src: imagemCarta("AH"), x: "12%", y: "14%", r: -18, d: 0 },
  { src: imagemCarta("KD"), x: "52%", y: "8%", r: 12, d: 1.2 },
  { src: IMG_VERSO, x: "30%", y: "40%", r: -6, d: 2.1 },
  { src: imagemCarta("0S"), x: "66%", y: "46%", r: 20, d: 0.6 },
  { src: imagemCarta("QC"), x: "8%", y: "24%", r: 9, d: 1.7 },
];

export default function VitrineAuth() {
  return (
    <aside className={styles.vitrine}>
      {CARTAS.map((c, i) => (
        <div
          key={i}
          className={styles.carta}
          style={{ left: c.x, top: c.y, "--r": `${c.r}deg`, animationDelay: `${c.d}s` }}
          aria-hidden="true"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.src} alt="" draggable={false} />
        </div>
      ))}

      <blockquote className={`display ${styles.frase}`}>
        “A casa sempre tem
        <br />
        <em>uma carta na manga.</em>”
        <footer>Por sorte, aqui é só o dealer — e ele segue regras fixas.</footer>
      </blockquote>
    </aside>
  );
}
