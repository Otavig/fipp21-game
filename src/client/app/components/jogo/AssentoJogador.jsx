import MaoCartas from "@/app/components/jogo/MaoCartas";
import PilhaFichas from "@/app/components/jogo/PilhaFichas";
import SeloResultado from "@/app/components/jogo/SeloResultado";
import NumeroAnimado from "@/app/components/ui/NumeroAnimado";
import { iniciais } from "@/app/lib/format";
import styles from "./AssentoJogador.module.css";

const FINAIS = ["venceu", "blackjack", "empate", "perdeu", "estourou"];



export default function AssentoJogador({ jogador, naVez, rot = 0, deslocamento = 0 }) {
  const final = FINAIS.includes(jogador.status);
  const ganhou = jogador.status === "venceu" || jogador.status === "blackjack";
  const apagado = jogador.status === "perdeu" || jogador.status === "estourou" || jogador.status === "sem-saldo";

  const classes = [
    styles.assento,
    jogador.eu ? styles.eu : "",
    naVez ? styles.naVez : "",
    ganhou ? styles.ganhou : "",
    apagado ? styles.apagado : "",
    jogador.status === "estourou" ? styles.tremer : "",
  ].join(" ");

  return (
    <div className={classes} style={{ "--rot": `${rot}deg`, "--dy": `${deslocamento}px` }}>
      <div className={styles.areaMao}>
        <MaoCartas cartas={jogador.cartas} destaque={jogador.status === "blackjack"} />
        {final && <SeloResultado status={jogador.status} ganho={jogador.ganho} />}
      </div>

      <div className={styles.aposta}>
        {jogador.aposta > 0 ? <PilhaFichas valor={jogador.aposta} tamanho={40} /> : <span className={styles.circulo} />}
      </div>

      <div className={styles.placa}>
        <span className={styles.avatar}>{iniciais(jogador.nome)}</span>
        <div>
          <strong>{jogador.eu ? `${jogador.nome} (você)` : jogador.nome}</strong>
          <small>
            <NumeroAnimado valor={jogador.saldo} /> fichas
          </small>
        </div>
        {jogador.status === "sem-saldo" && <em className={styles.sem}>sem saldo</em>}
      </div>
    </div>
  );
}
