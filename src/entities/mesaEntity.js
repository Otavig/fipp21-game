import SalaEntity from './salaEntity.js';
import ParticipanteEntity from './participanteEntity.js';
import RodadaEntity from './rodadaEntity.js';
import ApostaEntity from './apostaEntity.js';
import TurnoEntity from './turnoEntity.js';
import CartaEntity from './cartaEntity.js';
import { PagamentoBlackjack } from '../utils/pagamentoBlackjack.js';

const pagamento = new PagamentoBlackjack();
const dinheiro = v => Math.round(v * 100) / 100;

export default class MesaEntity {
    constructor(sala, jogadores, rodada) {
        this.id = sala.salId;
        this.nome = sala.salNome;
        this.donoId = sala.usuId;
        this.jogadores = jogadores;
        this.rodada = rodada;
    }

    static toMap(sala, participantes, round, apostas = [], turnos = [], cartas = []) {
        const apostasMapeadas = apostas.map(row => ApostaEntity.toMap(row));
        const turnosMapeados = turnos.map(row => TurnoEntity.toMap(row));
        const cartasMapeadas = cartas.map(row => CartaEntity.toMap(row));

        const r = round ? RodadaEntity.toMap(round) : null;
        const fase = !r ? 'apostando' : r.rodDtfim ? 'resultado' : r.rodCodigobaralho ? 'jogando' : 'apostando';
        const dealer = cartasMapeadas.filter(c => c.parId === null).map(c => c.toCarta());
        const jogadores = participantes.map(row => {
            const participante = ParticipanteEntity.toMap(row);
            const turno = turnosMapeados.find(t => t.parId === participante.parId);
            const aposta = apostasMapeadas.find(a => a.parId === participante.parId)?.apoValor || 0;
            const cartasJogador = cartasMapeadas.filter(c => c.parId === participante.parId).map(c => c.toCarta());
            const ativo = participante.parDtsaida === null;
            let status = participante.parSaldo > 10 ? 'aguardando' : 'sem-saldo';
            let ganho = 0;
            if (turno) {
                const bruto = turno.turStatus;
                status = 'aguardando';
                if (fase === 'resultado' && cartasJogador.length) {
                    const res = pagamento.resolver(cartasJogador, dealer, aposta);
                    if (bruto === 'Perdeu' && res.retorno > 0) {
                        status = 'desistiu';
                        ganho = -aposta;
                    } else {
                        status = res.status;
                        ganho = dinheiro(res.retorno - aposta);
                    }
                } else if (bruto === 'Jogando') status = 'jogando';
                else if (bruto === 'Estourou') { status = 'estourou'; ganho = fase === 'resultado' ? -aposta : 0; }
                else if (bruto === 'Perdeu') { status = 'desistiu'; ganho = -aposta; }
                else if (cartasJogador.length) status = 'parou';
            }
            return {
                id: participante.parId, usuarioId: participante.usuId, nome: row.usu_nome,
                ativo, saldo: Number(participante.parSaldo),
                inRound: Boolean(turno), status, aposta, ganho, cartas: cartasJogador,
            };
        });
        let rodada = null;
        if (r) {
            const vez = fase === 'jogando' ? jogadores.find(j => j.ativo && j.inRound && j.status === 'jogando') : null;
            rodada = {
                id: r.rodId, numero: Number(round.numero), fase, vez: vez?.id ?? null,
                baralho: r.rodCodigobaralho ? { id: r.rodCodigobaralho, restantes: 52 - cartasMapeadas.length } : null,
                dealer,
            };
        }
        return new MesaEntity(SalaEntity.toMap(sala), jogadores, rodada);
    }
}
