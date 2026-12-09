import CartaoSala from "@/app/components/sala/CartaoSala";
import styles from "./GradeSalas.module.css";

export default function GradeSalas({ salas }) {
  return (
    <div className={styles.grade}>
      {salas.map((s, i) => (
        <CartaoSala key={s.salId} sala={s} indice={i} />
      ))}
    </div>
  );
}
