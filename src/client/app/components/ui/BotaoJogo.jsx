import Link from "next/link";
import styles from "./BotaoJogo.module.css";


export default function BotaoJogo({
  children,
  variante = "lima",
  tamanho = "md",
  href,
  icone,
  carregando = false,
  desabilitado = false,
  bloco = false,
  className = "",
  ...resto
}) {
  const classes = [
    styles.botao,
    styles[variante],
    styles[tamanho],
    bloco ? styles.bloco : "",
    carregando ? styles.carregando : "",
    className,
  ].join(" ");

  const conteudo = (
    <>
      <span className={styles.brilho} aria-hidden="true" />
      {icone && <span className={styles.icone}>{icone}</span>}
      <span className={styles.rotulo}>{children}</span>
    </>
  );

  if (href && !desabilitado) {
    return (
      <Link href={href} className={classes} {...resto}>
        {conteudo}
      </Link>
    );
  }

  return (
    <button className={classes} disabled={desabilitado || carregando} {...resto}>
      {conteudo}
    </button>
  );
}
