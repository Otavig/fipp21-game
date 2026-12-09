"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";
import Logo from "@/app/components/ui/Logo";
import SeletorDesempenho from "./SeletorDesempenho";
import BotaoJogo from "@/app/components/ui/BotaoJogo";
import { iniciais } from "@/app/lib/format";
import styles from "./Cabecalho.module.css";

export default function Cabecalho() {
  const { usuario, sair } = useAuth();
  const pathname = usePathname();

  const link = (href, texto) => (
    <Link href={href} className={`${styles.link} ${pathname.startsWith(href) ? styles.ativo : ""}`}>
      {texto}
    </Link>
  );

  return (
    <header className={styles.cabecalho}>
      <div className={`conteudo ${styles.barra}`}>
        <Logo />

        <nav className={styles.nav} aria-label="Principal">
          {usuario ? (
            <>
              {link("/sala/listar", "Minhas salas")}
              {link("/sala/criar", "Nova sala")}
              {link("/usuario", "Conta")}
            </>
          ) : (
            <>
              <Link href="/#regras" className={styles.link}>Regras</Link>
              <Link href="/#pagamentos" className={styles.link}>Pagamentos</Link>
            </>
          )}
        </nav>

        <div className={styles.acoes}>
          <SeletorDesempenho />
          {usuario ? (
            <>
              <Link href="/usuario" className={styles.avatar} title={usuario.nome}>
                {iniciais(usuario.nome)}
              </Link>
              <BotaoJogo variante="fantasma" tamanho="sm" onClick={sair}>
                Sair
              </BotaoJogo>
            </>
          ) : (
            <BotaoJogo href="/auth" tamanho="sm">
              Entrar na mesa
            </BotaoJogo>
          )}
        </div>
      </div>
    </header>
  );
}
