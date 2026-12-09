import Logo from "@/app/components/ui/Logo";
import styles from "./Rodape.module.css";

export default function Rodape() {
  return (
    <footer className={styles.rodape}>
      <div className={`conteudo ${styles.dentro}`}>
        <Logo />
        <p className={styles.texto}>
          Projeto acadêmico de blackjack multiplayer. Jogue com responsabilidade: aqui as fichas são todas de mentira.
        </p>
        <p className={styles.mini}>Baralho por deckofcardsapi.com</p>
      </div>
    </footer>
  );
}
