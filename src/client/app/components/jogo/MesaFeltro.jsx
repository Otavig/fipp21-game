import styles from "./MesaFeltro.module.css";


export default function MesaFeltro() {
  return (
    <div className={styles.trilho} aria-hidden="true">
      <div className={styles.feltro}>
        <div className={styles.linha} />
        <svg className={styles.texto} viewBox="0 0 1000 230" preserveAspectRatio="xMidYMid meet">
          <defs>
            <path id="arco-a" d="M 100 40 Q 500 150 900 40" />
            <path id="arco-b" d="M 250 100 Q 500 210 750 100" />
          </defs>
          <text className={styles.grande}>
            <textPath href="#arco-a" startOffset="50%" textAnchor="middle">
              BLACKJACK PAGA 3 PARA 2
            </textPath>
          </text>
          <text className={styles.pequeno}>
            <textPath href="#arco-b" startOffset="50%" textAnchor="middle">
              ◆ DEALER PARA NO 17 ◆
            </textPath>
          </text>
        </svg>
      </div>
    </div>
  );
}
