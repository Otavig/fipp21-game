"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import ApiClient from "@/app/apiClient";

const inicial = {
  fase: "conectando", rodada: 1, jogadores: [], dealer: { cartas: [] },
  vez: null, baralho: null, mensagem: "Conectando à mesa…",
};
const semJogador = { saldo: 0, cartas: [], status: "aguardando", podeApostar: false };

export default function useMesa(usuario, salaId) {
  const router = useRouter();
  const [estado, setEstado] = useState(inicial);
  const [apostaPendente, setAposta] = useState(0);
  const [ocupado, setOcupado] = useState(false);
  const socketRef = useRef(null);
  const estadoRef = useRef(inicial);
  const enviando = useRef(false);

  useEffect(() => {
    if (!usuario?.id) return;
    let ativo = true;
    let socket;
    const receber = estado => {
      if (!ativo) return;
      estadoRef.current = estado;
      setEstado(estado);
      setAposta(0);
    };
    ApiClient.post(`/sala/${encodeURIComponent(salaId)}/entrar`)
      .then(estado => {
        if (!ativo) return;
        receber(estado);
        socket = io(process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000", { withCredentials: true });
        socketRef.current = socket;
        socket.on("connect", () => {
          socket.timeout(20000).emit("mesa:entrar", { salaId }, (erro, resposta) => {
            if (!ativo) return;
            if (erro || !resposta?.ok) toast.error(resposta?.msg || "Não foi possível conectar à mesa.");
            else receber(resposta.estado);
          });
        });
        socket.on("mesa:estado", receber);
        socket.on("mesa:saiu", () => {
          socket.disconnect();
          if (ativo) router.replace("/sala/listar");
        });
        socket.on("connect_error", erro => toast.error(erro.message || "Conexão interrompida."));
      })
      .catch(erro => {
        if (ativo) {
          setEstado({ ...inicial, mensagem: erro.message });
          toast.error(erro.message);
        }
      });
    return () => {
      ativo = false;
      socket?.disconnect();
      socketRef.current = null;
    };
  }, [usuario?.id, salaId, router]);

  const acoes = useMemo(() => {
    const enviar = (acao, valor) => {
      if (!socketRef.current?.connected || enviando.current) return;
      enviando.current = true;
      setOcupado(true);
      socketRef.current.timeout(30000).emit("mesa:acao", {
        salaId, acao, valor, rodadaId: estadoRef.current.rodadaId,
      }, (erro, resposta) => {
        enviando.current = false;
        setOcupado(false);
        if (erro || !resposta?.ok) toast.error(resposta?.msg || "Sem resposta da mesa. Aguarde a reconexão.");
      });
    };
    return {
      adicionarFicha: valor => {
        const eu = estadoRef.current.jogadores.find(j => j.eu);
        if (eu?.podeApostar && !enviando.current) setAposta(atual => atual + valor <= eu.saldo ? atual + valor : atual);
      },
      limparAposta: () => setAposta(0),
      definirAposta: valor => {
        const eu = estadoRef.current.jogadores.find(j => j.eu);
        if (eu?.podeApostar && !enviando.current && (valor === null || Number.isFinite(valor) && valor >= 0 && valor <= eu.saldo)) setAposta(valor ?? 0);
      },
      confirmarAposta: valor => enviar("apostar", valor),
      pedir: () => enviar("pedir"),
      parar: () => enviar("parar"),
      novaRodada: () => enviar("nova-rodada"),
      sair: async () => {
        await ApiClient.post(`/sala/${encodeURIComponent(salaId)}/sair`);
        socketRef.current?.disconnect();
      },
    };
  }, [salaId]);

  return { ...estado, ocupado, apostaPendente, eu: estado.jogadores.find(j => j.eu) || semJogador, acoes };
}
