import Fundo from "@/app/components/ui/Fundo";
import Cabecalho from "@/app/components/layout/Cabecalho";
import Rodape from "@/app/components/layout/Rodape";


export default function Casca({ children, rodape = true }) {
  return (
    <>
      <Fundo />
      <Cabecalho />
      <main style={{ minHeight: "calc(100vh - 74px)" }}>{children}</main>
      {rodape && <Rodape />}
    </>
  );
}
