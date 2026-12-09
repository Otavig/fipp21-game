import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { configurar } from '../src/config.js';
import Database from '../src/db/database.js';
import UsuarioRepository from '../src/repositories/usuarioRepository.js';
import SalaRepository from '../src/repositories/salaRepository.js';
import JogoRepository from '../src/repositories/jogoRepository.js';
import AuthController from '../src/controllers/authController.js';
import JogoController from '../src/controllers/jogoController.js';
import { PagamentoBlackjack } from '../src/utils/pagamentoBlackjack.js';

test('modelo original: sete tabelas, setup idempotente e partidas persistidas com o ENUM do professor', { skip: !process.env.TEST_DB_NAME, timeout: 30000 }, async t => {
    assert.match(process.env.TEST_DB_NAME, /_test$/);
    const env = { ...process.env, DB_NAME: process.env.TEST_DB_NAME };
    for (let i = 0; i < 2; i++) execFileSync(process.execPath, ['scripts/setup-db.js'], { env, stdio: 'pipe' });
    const config = configurar();
    const db = new Database({ ...config.database, database: process.env.TEST_DB_NAME });
    t.after(() => db.close());
    const auth = new AuthController(new UsuarioRepository(db), config.secret);
    const usuarios = [];
    for (const nome of ['Ana modelo', 'Bia modelo']) usuarios.push(await auth.cadastrar({ nome, email: `${randomUUID()}@example.com`, senha: '123456' }));
    const [ana, bia] = usuarios;
    const preparar = async (valores, ambos = true) => {
        const cartas = valores.map((valor, i) => ({ valor, codigo: `${i}H`, imagem: 'carta.png', naipe: 'HEARTS', visivel: true }));
        const baralho = {
            criar: async () => ({ id: randomUUID(), restantes: 52 }),
            comprar: async (id, n) => ({ cartas: cartas.splice(0, n), restantes: cartas.length }),
        };
        const jogo = new JogoController(db, new SalaRepository(db), new JogoRepository(db), baralho, new PagamentoBlackjack());
        const { codigoSala: salaId } = await jogo.criar(ana.id, 'Modelo original');
        let estado = await jogo.entrar(salaId, ana);
        if (ambos) estado = await jogo.entrar(salaId, bia);
        const acao = (usuario, nome, valor) => jogo.executar(salaId, usuario.id, nome, valor, estado.rodadaId);
        await acao(ana, 'apostar', 50);
        if (ambos) await acao(bia, 'apostar', 50);
        return { jogo, salaId, acao, rodadaId: estado.rodadaId };
    };

    await t.test('schema, colunas, tipos, dez relacionamentos e dealer anulável', async () => {
        const resultado = execFileSync(process.execPath, ['scripts/check-db.js'], { env, encoding: 'utf8', stdio: 'pipe' });
        assert.match(resultado, /7 tabelas/);
        const [relacoes] = await db.query('SELECT COUNT(*) AS total FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA = DATABASE() AND REFERENCED_TABLE_NAME IS NOT NULL');
        assert.equal(relacoes.total, 10);
        const anulaveis = await db.query("SELECT IS_NULLABLE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME IN ('tb_turno', 'tb_carta') AND COLUMN_NAME = 'par_id'");
        assert.deepEqual(anulaveis.map(c => c.IS_NULLABLE), ['YES', 'YES']);
    });

    await t.test('parar não grava vitória antecipada e preserva a vez do outro jogador', async () => {
        const { jogo, salaId, acao, rodadaId } = await preparar([10, 9, 10, 9, 8, 7]);
        await acao(ana, 'parar');
        const estado = await jogo.obter(salaId, ana.id);
        assert.equal(estado.jogadores.find(j => j.eu).status, 'parou');
        assert.equal(estado.vez, 1);
        const [turno] = await db.query('SELECT t.tur_status FROM tb_turno t JOIN tb_participante p ON p.par_id = t.par_id WHERE t.rod_id = ? AND p.usu_id = ?', [rodadaId, ana.id]);
        assert.equal(turno.tur_status, null);
    });

    await t.test('empate persiste sem registrar derrota e não paga duas vezes', async () => {
        const { jogo, salaId, acao, rodadaId } = await preparar([10, 10, 8, 8], false);
        await acao(ana, 'parar');
        const estado = await jogo.obter(salaId, ana.id);
        assert.equal(estado.jogadores[0].status, 'empate');
        assert.equal(estado.jogadores[0].saldo, 1000);
        const [turno] = await db.query('SELECT tur_status FROM tb_turno WHERE rod_id = ? AND par_id IS NOT NULL', [rodadaId]);
        assert.equal(turno.tur_status, null);
        await assert.rejects(acao(ana, 'parar'), { status: 409 });
    });

    await t.test('desistência seguida de reentrada não aparece como vitória nem credita aposta', async () => {
        const { jogo, salaId, acao } = await preparar([10, 9, 10, 10, 9, 7]);
        await jogo.sair(salaId, ana.id);
        await jogo.entrar(salaId, ana);
        await acao(bia, 'parar');
        const estado = await jogo.obter(salaId, ana.id);
        assert.equal(estado.jogadores.find(j => j.eu).status, 'desistiu');
        assert.equal(estado.jogadores.find(j => j.eu).saldo, 950);
        assert.equal(estado.jogadores.find(j => j.eu).ganho, -50);
    });

    await t.test('e-mail duplicado é bloqueado e índices de unicidade dispensam tabela auxiliar', async () => {
        const u = await auth.autenticar((await auth.login({ email: ana.email, senha: '123456' })).token);
        assert.equal(u.id, ana.id);
        await assert.rejects(auth.cadastrar({ nome: 'Duplicado', email: ana.email.toUpperCase(), senha: '123456' }), { status: 409 });
        const [conta] = await db.query('SELECT COUNT(*) AS total FROM tb_usuario WHERE usu_email = ?', [ana.email]);
        assert.equal(conta.total, 1);
        const indices = await db.query("SELECT DISTINCT INDEX_NAME FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND NON_UNIQUE = 0 AND INDEX_NAME IN ('uq_usuario_email', 'uq_participante_sala_usuario')");
        assert.equal(indices.length, 2);
    });

    await t.test('21 e natural do dealer preservam a vez após carregar a rodada do modelo original', async () => {
        const { jogo, salaId, acao } = await preparar([10, 11, 8, 10, 3], false);
        let estado = await jogo.obter(salaId, ana.id);
        assert.equal(estado.fase, 'jogando');
        assert.deepEqual(estado.dealer.cartas[1], { visivel: false, ordem: 1 });
        await acao(ana, 'pedir');
        estado = await jogo.obter(salaId, ana.id);
        assert.equal(estado.jogadores[0].status, 'jogando');
        assert.equal(estado.vez, 0);
        await acao(ana, 'parar');
        estado = await jogo.obter(salaId, ana.id);
        assert.equal(estado.fase, 'resultado');
        assert.equal(estado.jogadores[0].saldo, 950);
    });
});
