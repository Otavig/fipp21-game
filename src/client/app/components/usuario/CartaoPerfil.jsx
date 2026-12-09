"use client";

import { useAuth } from "@/app/context/AuthContext";
import { iniciais } from "@/app/lib/format";
import BotaoJogo from "@/app/components/ui/BotaoJogo";
import styles from "./CartaoPerfil.module.css";

export default function CartaoPerfil() {
  const { usuario, sair } = useAuth();

  return (
    <div className={`vidro ${styles.perfil}`}>
      <div className={styles.avatar}>{usuario ? iniciais(usuario.nome) : "…"}</div>
      <div className={styles.dados}>
        <h2 className="display">{usuario?.nome ?? "Carregando…"}</h2>
        <p>{usuario?.email}</p>
      </div>
      <BotaoJogo variante="fantasma" tamanho="sm" onClick={sair}>Sair da conta</BotaoJogo>
    </div>
  );
}
