import Casca from "@/app/components/layout/Casca";
import Hero from "@/app/components/home/Hero";
import FaixaRolante from "@/app/components/home/FaixaRolante";
import ComoFunciona from "@/app/components/home/ComoFunciona";
import ValoresCartas from "@/app/components/home/ValoresCartas";
import TabelaPagamentos from "@/app/components/home/TabelaPagamentos";
import ChamadaFinal from "@/app/components/home/ChamadaFinal";


export default function Home() {
  return (
    <Casca>
      <Hero />
      <FaixaRolante />
      <ComoFunciona />
      <ValoresCartas />
      <TabelaPagamentos />
      <ChamadaFinal />
    </Casca>
  );
}
