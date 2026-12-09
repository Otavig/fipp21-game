"use client";

import { useEffect, useRef, useState } from "react";
import { moeda } from "@/app/lib/format";


export default function NumeroAnimado({ valor, duracao = 700, formatar = moeda }) {
  const [exibido, setExibido] = useState(valor);
  const anterior = useRef(valor);

  useEffect(() => {
    const de = anterior.current;
    const para = valor;
    if (de === para) return;
    let quadro;
    const inicio = performance.now();

    const passo = (agora) => {
      const t = Math.min(1, (agora - inicio) / duracao);
      const suave = 1 - Math.pow(1 - t, 3);
      setExibido(de + (para - de) * suave);
      if (t < 1) quadro = requestAnimationFrame(passo);
      else anterior.current = para;
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [valor, duracao]);

  return <span>{formatar(Math.round(exibido * 100) / 100)}</span>;
}
