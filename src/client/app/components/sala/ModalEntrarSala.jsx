"use client";

import { useState } from "react";
import { Modal, Input } from "antd";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import ApiClient from "@/app/apiClient";
import BotaoJogo from "@/app/components/ui/BotaoJogo";
import styles from "./ModalEntrarSala.module.css";


export default function ModalEntrarSala({ aberto, aoFechar }) {
  const router = useRouter();
  const [codigo, setCodigo] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function entrar() {
    const limpo = codigo.trim();
    if (!limpo) return toast.error("Digite o código da sala.");

    setCarregando(true);
    try {
      await ApiClient.post(`/sala/${limpo}/entrar`);
      router.push(`/sala/${limpo}`);
    } catch (err) {
      toast.error(err.status === 404 ? "Sala não encontrada." : err.message || "Não consegui entrar nessa sala.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <Modal open={aberto} onCancel={aoFechar} footer={null} centered width={440} destroyOnHidden>
      <div className={styles.corpo}>
        <span className={styles.sobre}>Mesa privada</span>
        <h2 className="display">Digite o código</h2>
        <p>Peça o código a quem criou a sala. Ele aparece no cartão da sala.</p>

        <Input
          className={styles.campo}
          size="large"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ""))}
          onPressEnter={entrar}
          placeholder="000"
          inputMode="numeric"
          autoFocus
        />

        <BotaoJogo bloco carregando={carregando} onClick={entrar}>
          Entrar na sala
        </BotaoJogo>
      </div>
    </Modal>
  );
}
