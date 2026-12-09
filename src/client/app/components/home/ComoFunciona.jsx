import Revelar from "@/app/components/ui/Revelar";
import Ornamento from "@/app/components/ui/Ornamento";
import styles from "./ComoFunciona.module.css";

const PASSOS = [
  { n: "I", titulo: "Crie a sua conta", texto: "Cadastro rápido e você já entra com 1.000 fichas na carteira da mesa." },
  { n: "II", titulo: "Abra ou entre numa sala", texto: "Crie a sua sala ou entre numa existente com o código que um amigo mandou." },
  { n: "III", titulo: "Aposte e peça carta", texto: "Faça a aposta, escolha entre pedir ou parar e chegue o mais perto de 21." },
  { n: "IV", titulo: "Vença o crupiê", texto: "Mais pontos que o dealer, sem estourar, devolve a aposta e paga o mesmo valor." },
];

export default function ComoFunciona() {
  return (
    <section className={`conteudo ${styles.secao}`} id="como-funciona">
      <Ornamento texto="Como funciona" />
      <ol className={styles.lista}>
        {PASSOS.map((p, i) => (
          <Revelar as="li" key={p.n} atraso={i * 110} className={styles.passo}>
            <span className={`display ${styles.numero}`}>{p.n}</span>
            <h3 className={`display ${styles.titulo}`}>{p.titulo}</h3>
            <p>{p.texto}</p>
          </Revelar>
        ))}
      </ol>
    </section>
  );
}
