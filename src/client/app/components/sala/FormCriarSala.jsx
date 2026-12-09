"use client";

import { useState } from "react";
import { Form, Input } from "antd";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import ApiClient from "@/app/apiClient";
import BotaoJogo from "@/app/components/ui/BotaoJogo";
import Ficha from "@/app/components/ui/Ficha";
import styles from "./FormCriarSala.module.css";

export default function FormCriarSala() {
  const router = useRouter();
  const [carregando, setCarregando] = useState(false);

  async function criar({ nome }) {
    setCarregando(true);
    try {
      await ApiClient.post("/sala", { nome: nome.trim() });
      toast.success("Sala criada! Chame a mesa.");
      router.replace("/sala/listar");
    } catch (err) {
      toast.error(err.message || "Ocorreu um erro ao criar a sala!");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className={`vidro ${styles.caixa}`}>
      <div className={styles.fichas} aria-hidden="true">
        <Ficha valor={100} tamanho={58} />
        <Ficha valor={500} tamanho={70} />
        <Ficha valor={25} tamanho={50} />
      </div>

      <Form layout="vertical" onFinish={criar} requiredMark={false} size="large">
        <Form.Item
          label="Nome da sala"
          name="nome"
          rules={[
            { required: true, whitespace: true, message: "Por favor, insira o nome da sala" },
            { max: 200, message: "No máximo 200 caracteres" },
          ]}
        >
          <Input placeholder="Ex: Jogo com amigos" maxLength={200} showCount />
        </Form.Item>

        <ul className={styles.regras}>
          <li>Cada jogador entra com <b>1.000 fichas</b></li>
          <li>Só joga quem tem saldo <b>maior que 10</b></li>
          <li>Quem entra no meio da rodada joga na <b>próxima</b></li>
        </ul>

        <div className={styles.botoes}>
          <BotaoJogo variante="fantasma" href="/sala/listar">Cancelar</BotaoJogo>
          <BotaoJogo type="submit" carregando={carregando}>Criar sala</BotaoJogo>
        </div>
      </Form>
    </div>
  );
}
