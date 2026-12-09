"use client";

import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useAuth } from "@/app/context/AuthContext";
import useMesa from "@/app/hooks/useMesa";
import Fundo from "@/app/components/ui/Fundo";
import CabecalhoMesa from "@/app/components/jogo/CabecalhoMesa";
import MesaFeltro from "@/app/components/jogo/MesaFeltro";
import AreaDealer from "@/app/components/jogo/AreaDealer";
import AssentoJogador from "@/app/components/jogo/AssentoJogador";
import Sapato from "@/app/components/jogo/Sapato";
import PlacarLateral from "@/app/components/jogo/PlacarLateral";
import PainelAposta from "@/app/components/jogo/PainelAposta";
import BarraAcoes from "@/app/components/jogo/BarraAcoes";
import FaixaResultado from "@/app/components/jogo/FaixaResultado";
import { useDesempenho } from "@/app/hooks/useDesempenho";
import Comemoracao from "@/app/components/jogo/Comemoracao";
import styles from "./MesaJogo.module.css";


export default function MesaJogo({ salaId }) {
  const router = useRouter();
  const { usuario } = useAuth();
  const { nivel } = useDesempenho();
  const { fase, rodada, jogadores, dealer, vez, baralho, mensagem, ocupado, apostaPendente, eu, acoes } = useMesa(usuario, salaId);

  async function sair() {
    try {
      await acoes.sair();
      router.push("/sala/listar");
    } catch (erro) { toast.error(erro.message); }
  }

  const jogadorDaVez = vez != null ? jogadores[vez] : null;
  const minhaVez = fase === "jogando" && Boolean(jogadorDaVez?.eu);
  const ganhei = fase === "resultado" && (eu.status === "venceu" || eu.status === "blackjack");

  return (
    <div className={styles.mesa}>
      <Fundo estatico />
      <CabecalhoMesa salaId={salaId} rodada={rodada} baralho={baralho} aoSair={sair} />

      <section className={styles.palco}>
        <MesaFeltro />
        <PlacarLateral jogadores={jogadores} />

        <div className={styles.sapato}>
          <Sapato baralho={baralho} />
        </div>

        <div className={styles.dealer}>
          <AreaDealer cartas={dealer.cartas} ativo={fase === "dealer"} />
        </div>

        <div className={styles.assentos}>
          {jogadores.map((j, i) => {
            const d = i - (jogadores.length - 1) / 2;
            return (
              <AssentoJogador
                key={j.id}
                jogador={j}
                naVez={vez === i && fase === "jogando"}
                rot={d * 4}
                deslocamento={-(d * d) * 34}
              />
            );
          })}
        </div>
      </section>

      <footer className={styles.dock}>
        {fase !== "apostando" && fase !== "resultado" && !(fase === "jogando" && !minhaVez) && (
          <p key={mensagem} className={styles.mensagem}>{mensagem}</p>
        )}
        {fase === "apostando" && eu.podeApostar && (
          <>
            <p className={styles.mensagem}>{mensagem}</p>
            <PainelAposta
              saldo={eu.saldo}
              aposta={apostaPendente}
              aoAdicionar={acoes.adicionarFicha}
              aoDefinir={acoes.definirAposta}
              aoLimpar={acoes.limparAposta}
              aoConfirmar={() => acoes.confirmarAposta(apostaPendente)}
              ocupado={ocupado}
            />
          </>
        )}
        {fase === "apostando" && !eu.podeApostar && <p className={styles.mensagem}>Aguardando a próxima rodada ou as apostas dos participantes.</p>}
        {(fase === "jogando" || fase === "dealer") && (
          <BarraAcoes
            minhaVez={minhaVez}
            ocupado={ocupado}
            nomeDaVez={fase === "jogando" ? jogadorDaVez?.nome : null}
            aoPedir={acoes.pedir}
            aoParar={acoes.parar}
          />
        )}
        {fase === "resultado" && <FaixaResultado status={eu.status} mensagem={mensagem} aoContinuar={acoes.novaRodada} />}
      </footer>

      {ganhei && nivel !== "leve" && <Comemoracao key={rodada} ouro={eu.status === "blackjack"} />}
    </div>
  );
}
