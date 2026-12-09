import { InputNumber } from "antd";
import Ficha from "@/app/components/ui/Ficha";
import BotaoJogo from "@/app/components/ui/BotaoJogo";
import NumeroAnimado from "@/app/components/ui/NumeroAnimado";
import { SALDO_MINIMO, FICHAS, podeJogar } from "@/app/lib/blackjack";
import styles from "./PainelAposta.module.css";


export default function PainelAposta({ saldo, aposta, aoAdicionar, aoDefinir, aoLimpar, aoConfirmar, ocupado }) {
  if (!podeJogar(saldo)) {
    return (
      <div className={styles.painel}>
        <div className={styles.quebrado}>
          <strong className="display">Suas fichas acabaram</strong>
          <p>Só joga quem tem saldo maior que {SALDO_MINIMO}. Você pode continuar acompanhando a mesa.</p>
        </div>
      </div>
    );
  }

  const livre = saldo - aposta;

  return (
    <div className={styles.painel}>
      <div className={styles.fichas}>
        {FICHAS.map((f) => (
          <Ficha key={f} valor={f} tamanho={66} onClick={() => aoAdicionar(f)} desabilitada={ocupado || f > livre} />
        ))}
      </div>

      <div className={styles.resumo}>
        <div>
          <small><label htmlFor="valor-aposta">Aposta</label></small>
          <InputNumber id="valor-aposta" value={aposta} min={0} max={saldo} precision={2} step={0.01} onChange={aoDefinir} disabled={ocupado} className={styles.valorAposta} />
        </div>
        <div>
          <small>Saldo livre</small>
          <strong className="display"><NumeroAnimado valor={livre} /></strong>
        </div>
      </div>

      <div className={styles.botoes}>
        <BotaoJogo variante="fantasma" onClick={aoLimpar} desabilitado={ocupado || aposta === 0}>Limpar</BotaoJogo>
        <BotaoJogo onClick={aoConfirmar} desabilitado={ocupado || aposta <= 0 || aposta > saldo} tamanho="lg">
          Apostar e dar cartas
        </BotaoJogo>
      </div>
    </div>
  );
}
