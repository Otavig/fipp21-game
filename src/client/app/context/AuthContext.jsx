"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ApiClient from "@/app/apiClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const [usuario, setUsuario] = useState(null);
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    let ativo = true;
    ApiClient.get("/usuario/me")
      .then(u => { if (ativo) setUsuario(u); })
      .catch(() => { if (ativo) setUsuario(null); })
      .finally(() => { if (ativo) setPronto(true); });
    return () => { ativo = false; };
  }, []);

  const login = useCallback(async (email, senha) => {
    const { usuario } = await ApiClient.post("/login", { email, senha });
    setUsuario(usuario);
    return usuario;
  }, []);

  const cadastrar = useCallback(async ({ nome, email, senha }) => {
    await ApiClient.post("/usuario", { nome, email, senha });
    return login(email, senha);
  }, [login]);

  const sair = useCallback(async () => {
    await ApiClient.post("/login/sair");
    setUsuario(null);
    router.replace("/auth");
  }, [router]);

  const valor = useMemo(
    () => ({ usuario, pronto, login, cadastrar, sair }),
    [usuario, pronto, login, cadastrar, sair]
  );
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth precisa estar dentro de <AuthProvider>");
  return ctx;
}
