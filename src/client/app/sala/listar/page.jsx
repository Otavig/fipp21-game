import Casca from "@/app/components/layout/Casca";
import ListaSalas from "@/app/components/sala/ListaSalas";

export const metadata = { title: "Minhas salas · FIPP21" };

export default function SalasListarPage() {
  return (
    <Casca>
      <ListaSalas />
    </Casca>
  );
}
