"use client";

import Link from "next/link";
import toast from "react-hot-toast";
import { imagemCarta } from "@/app/lib/cartas";
import styles from "./CartaoSala.module.css";


const LEQUES = [["AS", "KD"], ["0H", "JS"], ["QC", "AD"], ["9S", "KH"]];

export default function CartaoSala({ sala, indice = 0 }) {
  const emAndamento = sala.status === "Em andamento";
  const [a, b] = LEQUES[sala.salId % LEQUES.length];

  async function copiarCodigo(e) {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(String(sala.salId));
      toast.success(`Código ${sala.salId} copiado!`);
    } catch {
      toast.error("Não consegui copiar o código.");
    }
  }

  return (
    <article className={styles.cartao} style={{ "--i": indice }}>
      <div className={styles.leque} aria-hidden="true">
        {/* eslint-disable @next/next/no-img-element */}
        <img src={imagemCarta(a)} alt="" draggable={false} />
        <img src={imagemCarta(b)} alt="" draggable={false} />
        {/* eslint-enable @next/next/no-img-element */}
      </div>

      <span className={`${styles.status} ${emAndamento ? styles.ao_vivo : styles.encerrada}`}>
        <i /> {sala.status ?? "Aguardando"}
      </span>

      <h3 className={`display ${styles.nome}`}>{sala.salNome}</h3>

      <div className={styles.meta}>
        <button type="button" className={styles.codigo} onClick={copiarCodigo} title="Copiar código da sala">
          <small>Código</small>
          <b>#{sala.salId}</b>
        </button>
        {sala.participantes != null && (
          <span className={styles.pessoas}>
            <b>{sala.participantes}</b> {sala.participantes === 1 ? "jogador" : "jogadores"}
          </span>
        )}
      </div>

      <Link href={`/sala/${sala.salId}`} className={styles.entrar}>
        Sentar na mesa <span>→</span>
      </Link>
    </article>
  );
}
