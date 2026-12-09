import MesaJogo from "@/app/components/jogo/MesaJogo";

export const metadata = { title: "Mesa · FIPP21" };


export default async function SalaJogoPage({ params }) {
  const { id } = await params;
  return <MesaJogo salaId={id} />;
}
