import Casca from "@/app/components/layout/Casca";
import BotaoJogo from "@/app/components/ui/BotaoJogo";
import { imagemCarta } from "@/app/lib/cartas";

export default function NaoEncontrada() {
  return (
    <Casca rodape={false}>
      <div style={{ display: "grid", placeItems: "center", textAlign: "center", padding: "90px 20px", gap: 12 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imagemCarta("KS")} alt="" width={120} style={{ transform: "rotate(-8deg)", filter: "drop-shadow(0 20px 16px #000)" }} />
        <h1 className="display" style={{ fontSize: "clamp(3rem,9vw,6rem)", margin: 0, color: "var(--coral)" }}>
          Estourou! <em style={{ color: "var(--marfim)" }}>404</em>
        </h1>
        <p style={{ color: "var(--marfim-fraco)", maxWidth: 420 }}>
          Essa página passou de 21 e foi retirada da mesa. Volte para o salão e tente outra carta.
        </p>
        <BotaoJogo href="/">Voltar ao salão</BotaoJogo>
      </div>
    </Casca>
  );
}
