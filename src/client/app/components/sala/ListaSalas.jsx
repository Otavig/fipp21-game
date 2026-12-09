"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import ApiClient from "@/app/apiClient";
import TituloPagina from "@/app/components/ui/TituloPagina";
import BotaoJogo from "@/app/components/ui/BotaoJogo";
import GradeSalas from "@/app/components/sala/GradeSalas";
import SalasCarregando from "@/app/components/sala/SalasCarregando";
import SalasVazio from "@/app/components/sala/SalasVazio";
import ModalEntrarSala from "@/app/components/sala/ModalEntrarSala";


export default function ListaSalas() {
  const [salas, setSalas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [modal, setModal] = useState(false);

  useEffect(() => {
    let ativo = true;
    ApiClient.get("/sala/lista-usu")
      .then(lista => { if (ativo) setSalas(Array.isArray(lista) ? lista : []); })
      .catch(() => { if (ativo) toast.error("Não foi possível carregar suas salas."); })
      .finally(() => { if (ativo) setCarregando(false); });
    return () => { ativo = false; };
  }, []);

  return (
    <div className="conteudo">
      <TituloPagina sobre="Área restrita" titulo="Minhas" destaque="salas">
        <BotaoJogo variante="fantasma" onClick={() => setModal(true)}>Entrar com código</BotaoJogo>
        <BotaoJogo href="/sala/criar">Nova sala</BotaoJogo>
      </TituloPagina>

      {carregando ? (
        <SalasCarregando />
      ) : salas.length === 0 ? (
        <SalasVazio aoEntrar={() => setModal(true)} />
      ) : (
        <GradeSalas salas={salas} />
      )}

      <ModalEntrarSala aberto={modal} aoFechar={() => setModal(false)} />
    </div>
  );
}
