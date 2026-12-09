"use client";

import toast from "react-hot-toast";
import Logo from "@/app/components/ui/Logo";
import BotaoJogo from "@/app/components/ui/BotaoJogo";
import styles from "./CabecalhoMesa.module.css";


export default function CabecalhoMesa({ salaId, rodada, baralho, aoSair }) {
  async function copiar() {
    try {
      await navigator.clipboard.writeText(String(salaId));
      toast.success(`Código ${salaId} copiado. Chame a mesa!`);
    } catch {
      toast.error("Não consegui copiar o código.");
    }
  }

  return (
    <header className={styles.topo}>
      <Logo />

      <div className={styles.centro}>
        <button className={styles.codigo} onClick={copiar} title="Copiar código da sala">
          <small>Sala</small>
          <b>#{salaId}</b>
        </button>
        <span className={styles.info}>
          <small>Rodada</small>
          <b>{rodada}</b>
        </span>
        <span className={styles.info} title="Um novo baralho a cada rodada">
          <small>Baralho</small>
          <b>{baralho ? `${baralho.restantes} cartas` : "—"}</b>
        </span>
      </div>

      <BotaoJogo variante="fantasma" tamanho="sm" onClick={aoSair}>
        Sair da sala
      </BotaoJogo>
    </header>
  );
}
