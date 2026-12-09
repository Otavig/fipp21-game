import Revelar from "@/app/components/ui/Revelar";
import Ornamento from "@/app/components/ui/Ornamento";
import styles from "./TabelaPagamentos.module.css";


const LINHAS = [
  { nome: "Blackjack natural", regra: "Ás + carta de 10 nas duas primeiras", retorno: "125", tom: "ouro" },
  { nome: "Vitória", regra: "Mais pontos que o dealer, sem estourar", retorno: "100", tom: "lima" },
  { nome: "Dealer estoura", regra: "Quem não estourou vence", retorno: "100", tom: "lima" },
  { nome: "Empate (push)", regra: "Mesma pontuação do dealer", retorno: "50", tom: "neutro" },
  { nome: "Você estoura", regra: "Passou de 21, perde na hora", retorno: "0", tom: "coral" },
  { nome: "Menos que o dealer", regra: "Pontuação menor no final", retorno: "0", tom: "coral" },
];

export default function TabelaPagamentos() {
  return (
    <section className={`conteudo ${styles.secao}`} id="pagamentos">
      <Ornamento texto="Quanto paga a mesa" />
      <p className={styles.nota}>Exemplo com aposta de <b>50 fichas</b>. O valor é o total que volta para o seu saldo.</p>

      <Revelar className={`vidro ${styles.tabela}`}>
        {LINHAS.map((l) => (
          <div key={l.nome} className={`${styles.linha} ${styles[l.tom]}`}>
            <div>
              <h4 className={`display ${styles.nome}`}>{l.nome}</h4>
              <span>{l.regra}</span>
            </div>
            <strong className={styles.retorno}>
              {l.retorno}
              <small>fichas</small>
            </strong>
          </div>
        ))}
      </Revelar>
    </section>
  );
}
