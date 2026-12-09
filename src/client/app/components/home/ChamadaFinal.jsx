import BotaoJogo from "@/app/components/ui/BotaoJogo";
import Revelar from "@/app/components/ui/Revelar";
import styles from "./ChamadaFinal.module.css";

export default function ChamadaFinal() {
  return (
    <Revelar className={`conteudo ${styles.caixa}`}>
      <div className={styles.dentro}>
        <h2 className={`display ${styles.titulo}`}>
          A mesa está <em>quente.</em>
        </h2>
        <p>Entre, aposte e descubra se hoje é o seu dia de bater o dealer.</p>
        <BotaoJogo href="/auth" tamanho="lg" variante="latao">Criar conta e jogar</BotaoJogo>
      </div>
    </Revelar>
  );
}
