import Ficha from "@/app/components/ui/Ficha";
import { FICHAS } from "@/app/lib/blackjack";
import { moeda } from "@/app/lib/format";
import styles from "./PilhaFichas.module.css";


function decompor(valor, limite = 7) {
  const lista = [];
  let resto = valor;
  for (const f of [...FICHAS].reverse()) {
    while (resto >= f && lista.length < limite) {
      lista.push(f);
      resto -= f;
    }
  }
  return lista;
}

export default function PilhaFichas({ valor, tamanho = 46, mostrarValor = true }) {
  if (!valor) return null;
  const fichas = decompor(valor);

  return (
    <div className={styles.pilha} style={{ "--t": `${tamanho}px` }}>
      <div className={styles.torre} style={{ height: tamanho + fichas.length * 5 }}>
        {fichas.map((f, i) => (
          <span
            key={i}
            className={styles.ficha}
            style={{ bottom: i * 5, left: (i % 2 ? 2 : -2) + "px", animationDelay: `${i * 60}ms` }}
          >
            <Ficha valor={f} tamanho={tamanho} />
          </span>
        ))}
      </div>
      {mostrarValor && <b className={styles.valor}>{moeda(valor)}</b>}
    </div>
  );
}
