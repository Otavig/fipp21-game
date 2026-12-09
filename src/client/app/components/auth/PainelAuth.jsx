"use client";

import { useState } from "react";
import Fundo from "@/app/components/ui/Fundo";
import Logo from "@/app/components/ui/Logo";
import FormLogin from "@/app/components/auth/FormLogin";
import FormCadastro from "@/app/components/auth/FormCadastro";
import VitrineAuth from "@/app/components/auth/VitrineAuth";
import styles from "./PainelAuth.module.css";


export default function PainelAuth() {
  const [aba, setAba] = useState("login");

  return (
    <div className={styles.pagina}>
      <Fundo />
      <VitrineAuth />

      <section className={styles.lado}>
        <div className={styles.topo}>
          <Logo tamanho="lg" />
        </div>

        <div className={`vidro ${styles.caixa}`}>
          <div className={styles.abas} role="tablist" data-aba={aba}>
            <button role="tab" aria-selected={aba === "login"} onClick={() => setAba("login")}>
              Entrar
            </button>
            <button role="tab" aria-selected={aba === "cadastro"} onClick={() => setAba("cadastro")}>
              Criar conta
            </button>
            <span className={styles.indicador} />
          </div>

          <div key={aba} className={styles.formulario}>
            {aba === "login" ? <FormLogin /> : <FormCadastro />}
          </div>
        </div>
      </section>
    </div>
  );
}
