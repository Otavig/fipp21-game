"use client";

import { useEffect } from "react";
import BotaoJogo from "@/app/components/ui/BotaoJogo";
import styles from "./BarraAcoes.module.css";


export default function BarraAcoes({ minhaVez, ocupado, nomeDaVez, aoPedir, aoParar }) {
  const ativo = minhaVez && !ocupado;

  useEffect(() => {
    if (!ativo) return;
    const tecla = (e) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "h") aoPedir();
      if (k === "s") aoParar();
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [ativo, aoPedir, aoParar]);

  if (!minhaVez) {
    return (
      <div className={styles.espera}>
        <span className={styles.pontos}><i /><i /><i /></span>
        {nomeDaVez ? `Aguardando ${nomeDaVez}` : "Aguardando o crupiê"}
      </div>
    );
  }

  return (
    <div className={styles.barra}>
      <BotaoJogo tamanho="lg" onClick={aoPedir} desabilitado={!ativo}>
        Pedir carta <kbd>H</kbd>
      </BotaoJogo>
      <BotaoJogo tamanho="lg" variante="latao" onClick={aoParar} desabilitado={!ativo}>
        Parar <kbd>S</kbd>
      </BotaoJogo>
    </div>
  );
}
