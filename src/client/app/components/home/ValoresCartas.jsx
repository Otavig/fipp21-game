import { imagemCarta } from "@/app/lib/cartas";
import Revelar from "@/app/components/ui/Revelar";
import Ornamento from "@/app/components/ui/Ornamento";
import styles from "./ValoresCartas.module.css";

const GRUPOS = [
  { codigos: ["2H", "5S", "9D"], valor: "2 a 10", texto: "Valem o número que está na carta." },
  { codigos: ["JC", "QD", "KH"], valor: "10", texto: "Valete, Dama e Rei valem 10 pontos cada." },
  { codigos: ["AS", "AH"], valor: "1 ou 11", texto: "O Ás conta como o que for melhor pra você." },
];

export default function ValoresCartas() {
  return (
    <section className={`conteudo ${styles.secao}`} id="regras">
      <Ornamento texto="Valor das cartas" />
      <div className={styles.grade}>
        {GRUPOS.map((g, i) => (
          <Revelar key={g.valor} atraso={i * 120} className={styles.grupo}>
            <div className={styles.cartas}>
              {g.codigos.map((c, k) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={c}
                  src={imagemCarta(c)}
                  alt={`Carta ${c}`}
                  style={{ "--k": k - (g.codigos.length - 1) / 2 }}
                  draggable={false}
                />
              ))}
            </div>
            <strong className={`display ${styles.valor}`}>{g.valor}</strong>
            <p>{g.texto}</p>
          </Revelar>
        ))}
      </div>
    </section>
  );
}
