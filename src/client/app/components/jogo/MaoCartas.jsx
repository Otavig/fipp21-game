import CartaJogo from "@/app/components/jogo/CartaJogo";
import SeloPontos from "@/app/components/jogo/SeloPontos";
import styles from "./MaoCartas.module.css";


export default function MaoCartas({ cartas, destaque = false }) {
  const temOculta = cartas.some((c) => !c.visivel);

  return (
    <div className={styles.mao}>
      <div className={styles.cartas}>
        {cartas.length === 0 ? <div className={styles.vazia} /> : null}
        {cartas.map((c, i) => (
          <CartaJogo key={c.codigo ?? `oculta-${i}`} carta={c} indice={i} destaque={destaque} />
        ))}
      </div>
      <SeloPontos cartas={cartas} escondida={temOculta} />
    </div>
  );
}
