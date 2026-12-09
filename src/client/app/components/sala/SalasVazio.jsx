import { IMG_VERSO } from "@/app/lib/cartas";
import BotaoJogo from "@/app/components/ui/BotaoJogo";
import styles from "./SalasVazio.module.css";

export default function SalasVazio({ aoEntrar }) {
  return (
    <div className={`vidro ${styles.vazio}`}>
      <div className={styles.pilha} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {[0, 1, 2].map((i) => <img key={i} src={IMG_VERSO} alt="" style={{ "--i": i }} draggable={false} />)}
      </div>
      <h3 className="display">Nenhuma mesa por aqui ainda</h3>
      <p>Abra a sua própria sala ou entre numa já existente usando o código que um amigo te passou.</p>
      <div className={styles.botoes}>
        <BotaoJogo href="/sala/criar">Criar sala</BotaoJogo>
        <BotaoJogo variante="fantasma" onClick={aoEntrar}>Entrar com código</BotaoJogo>
      </div>
    </div>
  );
}
