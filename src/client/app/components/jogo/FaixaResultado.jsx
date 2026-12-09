import BotaoJogo from "@/app/components/ui/BotaoJogo";
import styles from "./FaixaResultado.module.css";


export default function FaixaResultado({ status, mensagem, aoContinuar }) {
  const tom = status === "venceu" || status === "blackjack" ? "bom" : status === "empate" ? "neutro" : "ruim";

  return (
    <div className={`${styles.faixa} ${styles[tom]}`}>
      <p className="display">{mensagem}</p>
      <BotaoJogo onClick={aoContinuar} variante={tom === "bom" ? "latao" : "lima"} tamanho="lg">
        Próxima rodada
      </BotaoJogo>
    </div>
  );
}
