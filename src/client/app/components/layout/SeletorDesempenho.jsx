"use client";

import { useDesempenho } from "@/app/hooks/useDesempenho";

const ROTULOS = { auto: "Automático", leve: "PC fraco", medio: "Médio", alto: "PC bom" };

export default function SeletorDesempenho() {
  const { modo, nivel, setModo } = useDesempenho();
  return (
    <select
      value={modo}
      onChange={(e) => setModo(e.target.value)}
      aria-label="Desempenho gráfico"
      title={`Gráficos: ${ROTULOS[nivel]}`}
      style={{
        background: "rgba(2,16,14,.6)",
        color: "var(--marfim)",
        border: "1px solid var(--borda)",
        borderRadius: 10,
        padding: "6px 8px",
        fontSize: 13,
      }}
    >
      {Object.entries(ROTULOS).map(([v, r]) => (
        <option key={v} value={v}>
          {v === "auto" ? `Auto (${ROTULOS[nivel]})` : r}
        </option>
      ))}
    </select>
  );
}
