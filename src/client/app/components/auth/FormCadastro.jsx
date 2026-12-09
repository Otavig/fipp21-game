"use client";

import { useState } from "react";
import { Form, Input } from "antd";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useAuth } from "@/app/context/AuthContext";
import BotaoJogo from "@/app/components/ui/BotaoJogo";

export default function FormCadastro() {
  const { cadastrar } = useAuth();
  const router = useRouter();
  const [carregando, setCarregando] = useState(false);

  async function enviar(valores) {
    setCarregando(true);
    try {
      await cadastrar(valores);
      toast.success("Conta criada! Suas 1.000 fichas já estão na mesa.");
      router.replace("/sala/listar");
    } catch {
      toast.error("Não foi possível criar a conta. Esse e-mail já pode estar em uso.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <Form layout="vertical" onFinish={enviar} requiredMark={false} size="large">
      <Form.Item label="Nome" name="nome" rules={[{ required: true, message: "Como devemos te chamar?" }, { max: 100 }]}>
        <Input placeholder="Seu nome na mesa" autoComplete="name" />
      </Form.Item>

      <Form.Item
        label="E-mail"
        name="email"
        rules={[
          { required: true, message: "Informe o e-mail" },
          { type: "email", message: "E-mail inválido" },
        ]}
      >
        <Input placeholder="voce@email.com" autoComplete="email" />
      </Form.Item>

      <Form.Item
        label="Senha"
        name="senha"
        rules={[
          { required: true, message: "Crie uma senha" },
          { min: 6, message: "Use pelo menos 6 caracteres" },
        ]}
      >
        <Input.Password placeholder="Mínimo de 6 caracteres" autoComplete="new-password" />
      </Form.Item>

      <Form.Item
        label="Confirmar senha"
        name="confirmacao"
        dependencies={["senha"]}
        rules={[
          { required: true, message: "Repita a senha" },
          ({ getFieldValue }) => ({
            validator: (_, v) => (!v || getFieldValue("senha") === v ? Promise.resolve() : Promise.reject("As senhas não conferem")),
          }),
        ]}
      >
        <Input.Password placeholder="Repita a senha" autoComplete="new-password" />
      </Form.Item>

      <BotaoJogo type="submit" bloco carregando={carregando} tamanho="lg" variante="latao">
        Criar conta e jogar
      </BotaoJogo>
    </Form>
  );
}
