import { exigir } from '../errors/appError.js';
import { pontuar } from '../utils/pagamentoBlackjack.js';
import ApostaEntity from '../entities/apostaEntity.js';

class Fase {
    async executar() { exigir(false, 409, 'Ação indisponível nesta fase.'); }
}

class Apostando extends Fase {
    async executar(mesa, acao, jogador, valor) {
        exigir(acao === 'apostar', 409, 'Aguardando apostas.');
        exigir(jogador.inRound && jogador.saldo > 10, 409, 'Você só poderá jogar na próxima rodada ou está sem saldo.');
        exigir(jogador.aposta === 0, 409, 'Aposta já confirmada.');
        const aposta = new ApostaEntity(0, valor, jogador.id, mesa.dados.rodada.id);
        aposta.validar(jogador.saldo);
        jogador.aposta = valor;
        jogador.saldo = mesa.dinheiro(jogador.saldo - valor);
        await mesa.distribuirSePronto();
    }
}

class Jogando extends Fase {
    async executar(mesa, acao, jogador) {
        exigir(['pedir', 'parar'].includes(acao), 409, 'Escolha pedir ou parar.');
        exigir(mesa.dados.rodada.vez === jogador.id && jogador.status === 'jogando', 409, 'Aguarde sua vez.');
        if (acao === 'pedir') {
            jogador.cartas.push(...await mesa.comprar(1));
            const total = pontuar(jogador.cartas);
            jogador.status = total > 21 ? 'estourou' : 'jogando';
        } else jogador.status = 'parou';
        if (jogador.status !== 'jogando') await mesa.avancar();
    }
}

class Resultado extends Fase {
    async executar(mesa, acao) {
        exigir(acao === 'nova-rodada', 409, 'A rodada já terminou.');
        mesa.novaRodada();
    }
}

const fases = { apostando: new Apostando(), jogando: new Jogando(), resultado: new Resultado() };

export default class MesaController {
    constructor(dados, baralho, pagamento) {
        this.dados = dados;
        this.baralho = baralho;
        this.pagamento = pagamento;
    }

    dinheiro(valor) { return Math.round(valor * 100) / 100; }

    participante(usuarioId) {
        const jogador = this.dados.jogadores.find(j => j.usuarioId === usuarioId && j.ativo);
        exigir(jogador, 403, 'Entre na sala para jogar.');
        return jogador;
    }

    novaRodada() {
        const elegiveis = this.dados.jogadores.filter(j => j.ativo && j.saldo > 10);
        exigir(elegiveis.length > 0, 409, 'Nenhum participante com saldo suficiente.');
        const numero = (this.dados.rodada?.numero || 0) + 1;
        this.dados.rodada = { id: null, numero, fase: 'apostando', vez: null, baralho: null, dealer: [] };
        for (const j of this.dados.jogadores) {
            Object.assign(j, { inRound: elegiveis.includes(j), aposta: 0, cartas: [], ganho: 0, status: j.saldo > 10 ? 'aguardando' : 'sem-saldo' });
        }
    }

    async executar(usuarioId, acao, valor) {
        const jogador = this.participante(usuarioId);
        const fase = fases[this.dados.rodada?.fase];
        exigir(fase, 409, 'Não existe rodada aberta.');
        await fase.executar(this, acao, jogador, valor);
    }

    async comprar(quantidade) {
        const rodada = this.dados.rodada;
        const compra = await this.baralho.comprar(rodada.baralho.id, quantidade);
        rodada.baralho.restantes = compra.restantes;
        return compra.cartas;
    }

    async distribuirSePronto() {
        const jogadores = this.dados.jogadores.filter(j => j.ativo && j.inRound);
        if (jogadores.length === 0) {
            this.dados.rodada.fase = 'resultado';
            this.dados.rodada.vez = null;
            return;
        }
        if (jogadores.some(j => j.aposta === 0)) return;
        const rodada = this.dados.rodada;
        rodada.baralho = await this.baralho.criar();
        const cartas = await this.comprar((jogadores.length + 1) * 2);
        for (let volta = 0; volta < 2; volta++) {
            for (const jogador of jogadores) jogador.cartas.push(cartas.shift());
            rodada.dealer.push({ ...cartas.shift(), visivel: volta === 0 });
        }
        for (const jogador of jogadores) jogador.status = 'jogando';
        rodada.fase = 'jogando';
        rodada.vez = null;
        await this.avancar();
    }

    async avancar() {
        const proximo = this.dados.jogadores.find(j => j.ativo && j.inRound && j.status === 'jogando');
        this.dados.rodada.vez = proximo?.id ?? null;
        if (!proximo) await this.finalizar();
    }

    async finalizar() {
        const rodada = this.dados.rodada;
        rodada.dealer = rodada.dealer.map(c => ({ ...c, visivel: true }));
        const jogadores = this.dados.jogadores.filter(j => j.inRound && j.status !== 'desistiu');
        while (pontuar(rodada.dealer) < 17) rodada.dealer.push(...await this.comprar(1));
        for (const j of jogadores) {
            const resultado = this.pagamento.resolver(j.cartas, rodada.dealer, j.aposta);
            j.status = resultado.status;
            j.ganho = this.dinheiro(resultado.retorno - j.aposta);
            j.saldo = this.dinheiro(j.saldo + resultado.retorno);
        }
        rodada.fase = 'resultado';
        rodada.vez = null;
    }

    async sair(usuarioId) {
        const jogador = this.participante(usuarioId);
        jogador.ativo = false;
        if (!jogador.inRound || this.dados.rodada.fase === 'resultado') return;
        if (this.dados.rodada.fase === 'apostando') {
            jogador.saldo = this.dinheiro(jogador.saldo + jogador.aposta);
            jogador.aposta = 0;
            jogador.inRound = false;
            await this.distribuirSePronto();
        } else {
            jogador.status = 'desistiu';
            jogador.ganho = -jogador.aposta;
            if (this.dados.rodada.vez === jogador.id) await this.avancar();
        }
    }

    estado(usuarioId) {
        const eu = this.participante(usuarioId);
        const rodada = this.dados.rodada;
        const resultados = {
            blackjack: `Blackjack! Ganho de ${eu.ganho} fichas.`,
            venceu: `Você venceu! Ganho de ${eu.ganho} fichas.`,
            empate: 'Empate: aposta devolvida.',
            perdeu: `Você perdeu ${eu.aposta} fichas.`,
            estourou: `Você estourou e perdeu ${eu.aposta} fichas.`,
        };
        const jogadores = this.dados.jogadores.filter(j => j.ativo || j.inRound).map(j => ({
            id: j.id, nome: j.nome, eu: j.usuarioId === usuarioId, saldo: j.saldo,
            aposta: j.aposta, cartas: j.cartas, status: j.status, ganho: j.ganho,
            podeApostar: j.ativo && j.inRound && rodada?.fase === 'apostando' && j.aposta === 0 && j.saldo > 10,
        }));
        return {
            salaId: this.dados.id, rodadaId: rodada?.id, fase: rodada?.fase || 'apostando', rodada: rodada?.numero || 1,
            jogadores, vez: jogadores.findIndex(j => j.id === rodada?.vez) < 0 ? null : jogadores.findIndex(j => j.id === rodada?.vez),
            dealer: { cartas: (rodada?.dealer || []).map((c, ordem) => c.visivel ? { ...c, ordem } : { visivel: false, ordem }) },

            baralho: rodada?.baralho ? { restantes: rodada.baralho.restantes, origem: 'api' } : null,
            mensagem: rodada?.fase === 'resultado' ? resultados[eu.status] || 'Rodada encerrada.' : rodada?.fase === 'jogando' ? 'Aguarde sua vez para pedir carta ou parar.' : 'Confirme sua aposta. A distribuição começa quando todos apostarem.',
        };
    }
}
