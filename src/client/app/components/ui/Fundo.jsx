"use client";

import { useDesempenho } from "@/app/hooks/useDesempenho";
import styles from "./Fundo.module.css";



const VAGALUMES = Array.from({ length: 18 }, (_, i) => ({
  esquerda: (i * 37 + 11) % 100,
  duracao: 14 + ((i * 5) % 12),
  atraso: -((i * 3) % 14),
  tamanho: 3 + (i % 4),
}));

export default function Fundo({ estatico = false }) {
  const { nivel } = useDesempenho();
  const qtd = estatico ? 0 : nivel === "alto" ? VAGALUMES.length : nivel === "medio" ? 6 : 0;
  return (
    <div className={`${styles.fundo} ${estatico ? styles.estatico : ""}`} aria-hidden="true">
      <div className={styles.lustre} />
      <div className={styles.deco} />
      {nivel === "alto" && !estatico && <div className={styles.grao} />}
      {VAGALUMES.slice(0, qtd).map((v, i) => (
        <span
          key={i}
          className={styles.vagalume}
          style={{
            left: `${v.esquerda}%`,
            width: v.tamanho,
            height: v.tamanho,
            animationDuration: `${v.duracao}s`,
            animationDelay: `${v.atraso}s`,
          }}
        />
      ))}
      <div className={styles.vinheta} />
    </div>
  );
}
