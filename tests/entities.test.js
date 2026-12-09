import test from 'node:test';
import assert from 'node:assert/strict';
import UsuarioEntity from '../src/entities/usuarioEntity.js';
import SalaEntity from '../src/entities/salaEntity.js';
import ApostaEntity from '../src/entities/apostaEntity.js';
import MesaEntity from '../src/entities/mesaEntity.js';

test('entities validam entradas sem depender de controllers ou banco', () => {
    const usuario = new UsuarioEntity(0, ' Ana ', ' ANA@example.com ', '123456');
    assert.equal(usuario.validar(), true);
    assert.equal(usuario.nome, 'Ana');
    assert.equal(usuario.email, 'ana@example.com');
    assert.throws(() => new UsuarioEntity(0, 'Ana', 'invalido', '123456').validar(), { status: 400 });
    assert.throws(() => new UsuarioEntity(0, 'Ana', 'ana@example.com', '123').validar(), { status: 400 });
    assert.throws(() => new UsuarioEntity(0, null, null, null).validarLogin(), { status: 400 });
    assert.throws(() => new SalaEntity(0, '   ', 1).validar(), { status: 400 });
    assert.equal(new SalaEntity(0, ' Mesa ', 1).salNome, 'Mesa');
    assert.throws(() => SalaEntity.validarId('abc'), { status: 400 });
    assert.throws(() => new ApostaEntity(0, 100, 1, 1).validar(50), { status: 400 });
    assert.equal(new ApostaEntity(0, 10.03, 1, 1).validar(50), true);
});

test('entities mapeiam a mesa persistida, incluindo ganho e dealer sem participante', () => {
    const mesa = MesaEntity.toMap(
        { sal_id: 1, sal_nome: 'Mesa', usu_id: 2 },
        [{ par_id: 3, usu_id: 2, usu_nome: 'Ana', par_saldo: '1075.00', par_dtsaida: null }],
        { rod_id: 4, sal_id: 1, numero: '2', rod_dtfim: new Date(), rod_codigobaralho: 'baralho' },
        [{ apo_id: 5, apo_valor: '50.00', par_id: 3, rod_id: 4 }],
        [{ tur_id: 6, tur_status: 'Ganhou', par_id: 3, rod_id: 4 }],
        [
            { car_id: 7, car_codigo: 'AS', car_imagem: 'as.png', car_ordem: 0, car_visivel: 'S', car_valor: 10, car_naipe: 'SPADES', par_id: null, rod_id: 4 },
            { car_id: 8, car_codigo: 'KS', car_imagem: 'ks.png', car_ordem: 1, car_visivel: 'S', car_valor: 10, car_naipe: 'SPADES', par_id: null, rod_id: 4 },
            { car_id: 9, car_codigo: 'AH', car_imagem: 'ah.png', car_ordem: 0, car_visivel: 'S', car_valor: 11, car_naipe: 'HEARTS', par_id: 3, rod_id: 4 },
            { car_id: 10, car_codigo: 'KH', car_imagem: 'kh.png', car_ordem: 1, car_visivel: 'S', car_valor: 10, car_naipe: 'HEARTS', par_id: 3, rod_id: 4 },
        ],
    );
    assert.ok(mesa instanceof MesaEntity);
    assert.equal(mesa.jogadores[0].saldo, 1075);
    assert.equal(mesa.jogadores[0].aposta, 50);
    assert.equal(mesa.jogadores[0].ganho, 75);
    assert.equal(mesa.jogadores[0].status, 'blackjack');
    assert.equal(mesa.jogadores[0].inRound, true);
    assert.equal(mesa.rodada.numero, 2);
    assert.equal(mesa.rodada.baralho.id, 'baralho');
    assert.equal(mesa.rodada.dealer[0].codigo, 'AS');
    assert.equal(mesa.jogadores[0].cartas.length, 2);
    assert.equal(mesa.rodada.fase, 'resultado');
});
