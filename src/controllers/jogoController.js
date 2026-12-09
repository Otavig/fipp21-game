import { EventEmitter } from 'node:events';
import MesaController from './mesaController.js';
import SalaEntity from '../entities/salaEntity.js';
import { exigir } from '../errors/appError.js';

export default class JogoController {
    constructor(database, salas, jogos, baralho, pagamento, eventos = new EventEmitter()) {
        Object.assign(this, { database, salas, jogos, baralho, pagamento, eventos });
    }

    id(valor) {
        return SalaEntity.validarId(valor);
    }

    async criar(usuarioId, nome) {
        const sala = new SalaEntity(0, nome, usuarioId);
        sala.validar();
        const codigoSala = await this.salas.criar(sala);
        return { codigoSala };
    }

    listar(usuarioId) { return this.salas.listarPorUsu(usuarioId); }

    async transacao(id, operation, publicar = true) {
        id = this.id(id);
        const mesa = await this.database.transaction(async db => {
            exigir(await this.salas.bloquear(id, db), 404, 'Sala não encontrada.');
            const mesa = new MesaController(await this.jogos.carregar(id, db), this.baralho, this.pagamento);
            await operation(mesa, db);
            if (publicar) await this.jogos.salvar(mesa.dados, db);
            return mesa;
        });
        if (publicar) this.eventos.emit('mesa:alterada', mesa);
        return mesa;
    }

    async entrar(id, usuario) {
        const mesa = await this.transacao(id, async (mesa, db) => {
            let jogador = mesa.dados.jogadores.find(j => j.usuarioId === usuario.id);
            if (jogador?.ativo) return;
            if (!jogador) {
                const id = await this.jogos.adicionarParticipante(mesa.dados.id, usuario.id, mesa.dados.jogadores.length + 1, db);
                jogador = { id, usuarioId: usuario.id, nome: usuario.nome, saldo: 1000, aposta: 0, cartas: [], status: 'aguardando', ganho: 0, inRound: false };
                mesa.dados.jogadores.push(jogador);
            }
            jogador.ativo = true;
            if (!mesa.dados.rodada) mesa.novaRodada();
            else if (mesa.dados.rodada.fase === 'apostando' && jogador.saldo > 10 && !jogador.inRound) jogador.inRound = true;
        });
        return mesa.estado(usuario.id);
    }

    async obter(id, usuarioId) {
        const mesa = await this.transacao(id, mesa => mesa.participante(usuarioId), false);
        return mesa.estado(usuarioId);
    }

    async executar(id, usuarioId, acao, valor, rodadaId) {
        const mesa = await this.transacao(id, async mesa => {
            exigir(rodadaId === mesa.dados.rodada?.id, 409, 'A mesa mudou. Aguarde a atualização e tente novamente.');
            await mesa.executar(usuarioId, acao, valor);
        });
        return mesa.estado(usuarioId);
    }

    async sair(id, usuarioId) {
        await this.transacao(id, mesa => mesa.sair(usuarioId));
        return { ok: true };
    }
}
