import { Suspense } from "react";
import PainelAuth from "@/app/components/auth/PainelAuth";

export const metadata = { title: "Entrar · FIPP21" };


export default function AuthPage() {
  return (
    <Suspense fallback={null}>
      <PainelAuth />
    </Suspense>
  );
}
