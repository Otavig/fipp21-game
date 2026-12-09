"use client";

import { useState } from "react";
import { Form, Input } from "antd";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { useAuth } from "@/app/context/AuthContext";
import BotaoJogo from "@/app/components/ui/BotaoJogo";

export default function FormLogin() {
  const { login } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [carregando, setCarregando] = useState(false);

  async function enviar({ email, senha }) {
    setCarregando(true);
    try {
      const u = await login(email, senha);
      toast.success(`Mesa liberada, ${u.nome?.split(" ")[0] ?? "jogador"}!`);
      const destino = params.get("next");
      router.replace(destino?.startsWith("/") && !destino.startsWith("//") ? destino : "/sala/listar");
    } catch (err) {
      toast.error(err.message || "Não consegui entrar agora. Tente de novo.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <Form layout="vertical" onFinish={enviar} requiredMark={false} size="large">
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

      <Form.Item label="Senha" name="senha" rules={[{ required: true, message: "Informe a senha" }]}>
        <Input.Password placeholder="Sua senha" autoComplete="current-password" />
      </Form.Item>

      <BotaoJogo type="submit" bloco carregando={carregando} tamanho="lg">
        Entrar na mesa
      </BotaoJogo>
    </Form>
  );
}
