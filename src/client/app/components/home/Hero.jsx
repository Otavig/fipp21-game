import BotaoJogo from "@/app/components/ui/BotaoJogo";
import LequeCartas from "@/app/components/home/LequeCartas";
import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section className={`conteudo ${styles.hero}`}>
      <div className={styles.texto}>
        <span className={styles.etiqueta}>
          <i /> Mesas abertas · tempo real
        </span>

        <h1 className={`display ${styles.titulo}`}>
          Vinte e um,
          <br />
          <em>sem blefar</em>
          <br />
          com o crupiê.
        </h1>

        <p className={styles.sub}>
          Crie uma sala, chame a mesa e jogue rodadas contra o dealer. Cada rodada abre um baralho novo,
          cada jogador começa com <b>1.000 fichas</b> e o blackjack natural paga <b>3 para 2</b>.
        </p>

        <div className={styles.botoes}>
          <BotaoJogo href="/auth" tamanho="lg">Sentar na mesa</BotaoJogo>
          <BotaoJogo href="#regras" variante="fantasma" tamanho="lg">Ver as regras</BotaoJogo>
        </div>

        <dl className={styles.numeros}>
          <div><dt>1.000</dt><dd>fichas iniciais</dd></div>
          <div><dt>3:2</dt><dd>blackjack natural</dd></div>
          <div><dt>17</dt><dd>o dealer sempre para</dd></div>
        </dl>
      </div>

      <LequeCartas />
    </section>
  );
}
