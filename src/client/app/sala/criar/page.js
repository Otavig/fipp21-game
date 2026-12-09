import Casca from "@/app/components/layout/Casca";
import TituloPagina from "@/app/components/ui/TituloPagina";
import FormCriarSala from "@/app/components/sala/FormCriarSala";

export const metadata = { title: "Nova sala · FIPP21" };

export default function CriarSalaPage() {
  return (
    <Casca>
      <div className="conteudo">
        <TituloPagina sobre="Área restrita" titulo="Abrir uma" destaque="mesa" />
        <FormCriarSala />
      </div>
    </Casca>
  );
}
