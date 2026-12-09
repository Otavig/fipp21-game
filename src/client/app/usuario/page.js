import Casca from "@/app/components/layout/Casca";
import TituloPagina from "@/app/components/ui/TituloPagina";
import CartaoPerfil from "@/app/components/usuario/CartaoPerfil";

export const metadata = { title: "Minha conta · FIPP21" };

export default function UsuarioPage() {
  return (
    <Casca>
      <div className="conteudo">
        <TituloPagina sobre="Área restrita" titulo="Minha" destaque="conta" />
        <CartaoPerfil />
      </div>
    </Casca>
  );
}
