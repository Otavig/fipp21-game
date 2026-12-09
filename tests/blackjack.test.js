import test from 'node:test';
import assert from 'node:assert/strict';
import { pontuar, PagamentoBlackjack } from '../src/utils/pagamentoBlackjack.js';
import MesaController from '../src/controllers/mesaController.js';

const cartas = (...valores) => valores.map(valor => ({ valor, visivel: true, codigo: `${valor}S`, imagem: 'carta.png', naipe: 'SPADES' }));
const jogador = (id, saldo = 1000) => ({ id, usuarioId: id, nome: `Jogador ${id}`, saldo, ativo: true, cartas: [], aposta: 0, ganho: 0, status: 'aguardando', inRound: false });

function criarMesa(valores, jogadores = [jogador(1), jogador(2)]) {
    let deck = [];
    let criacoes = 0;
    const baralho = {
        criar: async () => { deck = cartas(...valores); return { id: `deck-${++criacoes}`, restantes: deck.length }; },
        comprar: async (id, n) => {
            assert.ok(deck.length >= n);
            return { cartas: deck.splice(0, n), restantes: deck.length };
        },
    };
    const mesa = new MesaController({ id: 1, jogadores, rodada: null }, baralho, new PagamentoBlackjack());
    mesa.novaRodada();
    return mesa;
}

test('pontuação rebaixa múltiplos ases sem alterar as cartas', () => {
    const mao = cartas(11, 11, 9);
    assert.equal(pontuar(mao), 21);
    assert.equal(pontuar(cartas(11, 11, 10, 9)), 21);
    assert.equal(mao[0].valor, 11);
});

test('pagamentos: vitória, derrota, empate, bust, natural e natural do dealer', () => {
    const pagamento = new PagamentoBlackjack();
    const casos = [
        [[10, 10], [10, 8], 'venceu', 100],
        [[10, 7], [10, 8], 'perdeu', 0],
        [[10, 8], [10, 8], 'empate', 50],
        [[10, 8, 5], [10, 8, 5], 'estourou', 0],
        [[10, 8], [10, 8, 5], 'venceu', 100],
        [[11, 10], [10, 8], 'blackjack', 125],
        [[11, 10], [11, 10], 'empate', 50],
        [[7, 7, 7], [11, 10], 'perdeu', 0],
        [[11, 10], [7, 7, 7], 'blackjack', 125],
    ];
    for (const [mao, dealer, status, retorno] of casos) {
        assert.deepEqual(pagamento.resolver(cartas(...mao), cartas(...dealer), 50), { status, retorno });
    }
});

test('apostas individuais, vez sequencial, carta oculta e pagamento único', async () => {
    const mesa = criarMesa([10, 9, 10, 8, 8, 7]);
    await mesa.executar(1, 'apostar', 50);
    assert.equal(mesa.dados.rodada.fase, 'apostando');
    await assert.rejects(mesa.executar(1, 'apostar', 50), { status: 409 });
    await mesa.executar(2, 'apostar', 100);
    const estado = mesa.estado(1);
    assert.equal(estado.jogadores[0].eu, true);
    assert.equal(estado.vez, 0);
    assert.deepEqual(estado.dealer.cartas[1], { visivel: false, ordem: 1 });
    assert.equal(estado.baralho.id, undefined);
    await assert.rejects(mesa.executar(2, 'parar'), { status: 409 });
    await mesa.executar(1, 'parar');
    await mesa.executar(2, 'parar');
    assert.equal(mesa.dados.rodada.fase, 'resultado');
    assert.equal(mesa.dados.jogadores[0].saldo, 1050);
    assert.equal(mesa.dados.jogadores[1].saldo, 1000);
    await assert.rejects(mesa.executar(2, 'parar'), { status: 409 });
    assert.equal(mesa.dados.jogadores[0].saldo, 1050);
});

test('dealer compra com 16 e para com 17; natural recebe 3:2', async () => {
    const mesa = criarMesa([11, 10, 10, 6, 11], [jogador(1)]);
    await mesa.executar(1, 'apostar', 50);
    await mesa.executar(1, 'parar');
    assert.equal(mesa.dados.rodada.dealer.length, 3);
    assert.equal(pontuar(mesa.dados.rodada.dealer), 17);
    assert.equal(mesa.dados.jogadores[0].saldo, 1075);
});

test('saldo precisa ser maior que 10; aposta inválida não debita saldo', async () => {
    const mesa = criarMesa([10, 10, 8, 7], [jogador(1), jogador(2, 10)]);
    assert.equal(mesa.dados.jogadores[1].inRound, false);
    for (const valor of [-1, 0, 1001, NaN, Infinity, '50', 10.001]) {
        await assert.rejects(mesa.executar(1, 'apostar', valor), { status: 400 });
        assert.equal(mesa.dados.jogadores[0].saldo, 1000);
    }
    await assert.rejects(mesa.executar(2, 'apostar', 10), { status: 409 });
    await assert.rejects(mesa.executar(99, 'apostar', 50), { status: 403 });
});

test('aposta com centavos aceita representação decimal válida', async () => {
    const mesa = criarMesa([10, 9, 10, 8, 8, 7]);
    await mesa.executar(1, 'apostar', 10.03);
    assert.equal(mesa.dados.jogadores[0].saldo, 989.97);
    assert.equal(mesa.dados.jogadores[0].aposta, 10.03);
});

test('apostas positivas abaixo de 10 são aceitas sem alterar a exigência de saldo maior que 10', async () => {
    for (const [valor, saldo] of [[0.01, 999.99], [1, 999], [9, 991]]) {
        const mesa = criarMesa([10, 9, 10, 8, 8, 7], [jogador(1), jogador(2, 10)]);
        assert.equal(mesa.dados.jogadores[1].inRound, false);
        await mesa.executar(1, 'apostar', valor);
        assert.equal(mesa.dados.jogadores[0].saldo, saldo);
        assert.equal(mesa.dados.jogadores[0].aposta, valor);
    }
});

test('atingir 21 mantém a vez e permite pedir novamente até estourar', async () => {
    const mesa = criarMesa([10, 9, 5, 8, 8, 2, 3, 1, 10]);
    await mesa.executar(1, 'apostar', 50);
    await mesa.executar(2, 'apostar', 50);
    await mesa.executar(1, 'pedir');
    assert.equal(pontuar(mesa.dados.jogadores[0].cartas), 21);
    assert.equal(mesa.dados.jogadores[0].status, 'jogando');
    assert.equal(mesa.dados.rodada.vez, 1);
    await mesa.executar(1, 'pedir');
    assert.equal(mesa.dados.jogadores[0].status, 'estourou');
    assert.equal(mesa.dados.rodada.vez, 2);
    await mesa.executar(2, 'parar');
    assert.equal(mesa.dados.jogadores[0].saldo, 950);
});

test('natural do dealer aguarda as ações do jogador e mantém a carta oculta', async () => {
    const mesa = criarMesa([10, 11, 8, 10, 3], [jogador(1)]);
    await mesa.executar(1, 'apostar', 50);
    assert.equal(mesa.dados.rodada.fase, 'jogando');
    assert.equal(mesa.dados.rodada.vez, 1);
    assert.deepEqual(mesa.estado(1).dealer.cartas[1], { visivel: false, ordem: 1 });
    await mesa.executar(1, 'pedir');
    assert.equal(pontuar(mesa.dados.jogadores[0].cartas), 21);
    assert.equal(mesa.dados.rodada.fase, 'jogando');
    await mesa.executar(1, 'parar');
    assert.equal(mesa.dados.rodada.fase, 'resultado');
    assert.equal(mesa.dados.jogadores[0].saldo, 950);
    assert.ok(mesa.dados.rodada.dealer.every(c => c.visivel));
});

test('natural do jogador mantém a escolha e dois naturais empatam após parar', async () => {
    const mesa = criarMesa([11, 11, 10, 10], [jogador(1)]);
    await mesa.executar(1, 'apostar', 50);
    assert.equal(mesa.dados.jogadores[0].status, 'jogando');
    assert.equal(mesa.dados.rodada.vez, 1);
    await mesa.executar(1, 'parar');
    assert.equal(mesa.dados.jogadores[0].status, 'empate');
    assert.equal(mesa.dados.jogadores[0].saldo, 1000);
});

test('dealer cumpre a compra obrigatória até 17 mesmo quando todos os jogadores estouram', async () => {
    const mesa = criarMesa([10, 10, 8, 6, 5, 4], [jogador(1)]);
    await mesa.executar(1, 'apostar', 50);
    await mesa.executar(1, 'pedir');
    assert.equal(mesa.dados.rodada.fase, 'resultado');
    assert.equal(pontuar(mesa.dados.rodada.dealer), 20);
    assert.equal(mesa.dados.rodada.dealer.length, 3);
    assert.equal(mesa.dados.jogadores[0].saldo, 950);
});

test('saída durante apostas devolve a aposta; saída no turno perde aposta e avança', async () => {
    const mesa = criarMesa([10, 9, 10, 8, 8, 7]);
    await mesa.executar(1, 'apostar', 50);
    await mesa.sair(1);
    assert.equal(mesa.dados.jogadores[0].saldo, 1000);
    assert.equal(mesa.dados.jogadores[0].inRound, false);

    const outra = criarMesa([10, 9, 10, 8, 8, 7]);
    await outra.executar(1, 'apostar', 50);
    await outra.executar(2, 'apostar', 50);
    await outra.sair(1);
    assert.equal(outra.dados.rodada.vez, 2);
    assert.equal(outra.dados.jogadores[0].saldo, 950);
    await outra.executar(2, 'parar');
    assert.equal(outra.dados.jogadores[0].saldo, 950);
});

test('participante que espera entra na próxima rodada, com novo baralho', async () => {
    const mesa = criarMesa([10, 10, 8, 7], [jogador(1)]);
    await mesa.executar(1, 'apostar', 50);
    const anterior = mesa.dados.rodada.baralho.id;
    mesa.dados.jogadores.push(jogador(2));
    await assert.rejects(mesa.executar(2, 'apostar', 50), { status: 409 });
    await mesa.executar(1, 'parar');
    await mesa.executar(2, 'nova-rodada');
    assert.equal(mesa.dados.jogadores[1].inRound, true);
    assert.equal(mesa.dados.rodada.numero, 2);
    assert.equal(mesa.dados.rodada.baralho, null);
    mesa.dados.jogadores[1].ativo = false;
    mesa.dados.jogadores[1].inRound = false;
    await mesa.executar(1, 'apostar', 50);
    assert.notEqual(mesa.dados.rodada.baralho.id, anterior);
});
