"use client";

import { createContext, createElement, useCallback, useContext, useEffect, useState } from "react";

const CHAVE = "fipp21:desempenho";
export const MODOS = ["auto", "leve", "medio", "alto"];
const Ctx = createContext({ modo: "auto", nivel: "alto", setModo: () => {} });


function porHardware() {
  const n = navigator;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || n.connection?.saveData) return "leve";
  const nucleos = n.hardwareConcurrency || 4;
  const memoria = n.deviceMemory || 4;
  if (nucleos <= 2 || memoria <= 2) return "leve";
  if (nucleos <= 4 || memoria <= 4) return "medio";
  return "alto";
}


function medirFps() {
  return new Promise((resolve) => {
    let quadros = 0;
    const ini = performance.now();
    const passo = (t) => {
      quadros++;
      if (t - ini >= 1000) return resolve((quadros * 1000) / (t - ini));
      requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  });
}

const ORDEM = ["leve", "medio", "alto"];
const pior = (a, b) => ORDEM[Math.min(ORDEM.indexOf(a), ORDEM.indexOf(b))];

export function DesempenhoProvider({ children }) {
  const [modo, setModoState] = useState("auto");
  const [detectado, setDetectado] = useState("alto");
  const nivel = modo === "auto" ? detectado : modo;

  useEffect(() => {
    let ativo = true;
    const quadro = requestAnimationFrame(() => {
      const salvo = localStorage.getItem(CHAVE);
      if (MODOS.includes(salvo)) setModoState(salvo);
      const base = porHardware();
      setDetectado(base);
      medirFps().then((fps) => {
        if (!ativo) return;
        if (fps < 25) setDetectado(pior(base, "leve"));
        else if (fps < 45) setDetectado(pior(base, "medio"));
      });
    });
    return () => { ativo = false; cancelAnimationFrame(quadro); };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.desempenho = nivel;
  }, [nivel]);

  const setModo = useCallback((m) => {
    setModoState(m);
    localStorage.setItem(CHAVE, m);
  }, []);

  return createElement(Ctx.Provider, { value: { modo, nivel, setModo } }, children);
}

export const useDesempenho = () => useContext(Ctx);
