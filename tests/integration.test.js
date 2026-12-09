import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { Server } from 'socket.io';
import { io as client } from 'socket.io-client';
import { configurar } from '../src/config.js';
import Database from '../src/db/database.js';
import UsuarioRepository from '../src/repositories/usuarioRepository.js';
import SalaRepository from '../src/repositories/salaRepository.js';
import JogoRepository from '../src/repositories/jogoRepository.js';
import AuthController from '../src/controllers/authController.js';
import JogoController from '../src/controllers/jogoController.js';
import { PagamentoBlackjack } from '../src/utils/pagamentoBlackjack.js';
import createApp from '../src/app.js';
import socketInit from '../src/sockets/socket.js';

test('MySQL + HTTP + dois sockets: concorrência, rollback, reconexão, entrada tardia e pagamentos', { skip: !process.env.TEST_DB_NAME, timeout: 30000 }, async t => {
    assert.match(process.env.TEST_DB_NAME, /_test$/, 'Use um banco dedicado com sufixo _test.');
    const config = configurar();
    const db = new Database({ ...config.database, database: process.env.TEST_DB_NAME });
    let falhar = false;
    let deck;
    let criacoes = 0;
    const baralho = {
        criar: async () => {
            deck = [10, 9, 10, 8, 8, 7].map((valor, i) => ({ valor, codigo: `${i}H`, imagem: 'https://example.com/carta.png', naipe: 'HEARTS', visivel: true }));
            return { id: `deck-secreto-${++criacoes}`, restantes: 52 };
        },
        comprar: async (id, quantidade) => {
            if (falhar) throw Object.assign(new Error('Baralho indisponível.'), { status: 502 });
            return { cartas: deck.splice(0, quantidade), restantes: 52 - quantidade };
        },
    };
    const auth = new AuthController(new UsuarioRepository(db), config.secret);
    const novoJogo = () => new JogoController(db, new SalaRepository(db), new JogoRepository(db), baralho, new PagamentoBlackjack());
    const jogo = novoJogo();
    const app = createApp({ auth, jogo, config });
    const server = http.createServer(app);
    const io = new Server(server, { cors: { origin: config.origin, credentials: true } });
    socketInit(io, auth, jogo, config.origin);
    const sockets = [];
    t.after(async () => {
        for (const socket of sockets) socket.disconnect();
        await new Promise(resolve => io.close(resolve));
        await db.close();
    });
    server.listen(0);
    await once(server, 'listening');
    const url = `http://localhost:${server.address().port}`;

    const criarUsuario = async nome => {
        const email = `${randomUUID()}@example.com`;
        const usuario = (await request(app).post('/usuario').send({ nome, email, senha: '123456' }).expect(201)).body;
        const response = await request(app).post('/login').send({ email, senha: '123456' }).expect(200);
        return { ...usuario, token: response.body.token, cookie: response.headers['set-cookie'][0].split(';')[0] };
    };
    const [ana, bia, caio] = await Promise.all(['Ana', 'Bia', 'Caio'].map(criarUsuario));
    const criado = await request(app).post('/sala').set('Cookie', ana.cookie).send({ nome: 'Sala de teste' }).expect(201);
    const salaId = criado.body.codigoSala;
    const listaVazia = await request(app).get('/sala/lista-usu').set('Cookie', bia.cookie).expect(200);
    assert.deepEqual(listaVazia.body, []);
    await request(app).get(`/sala/${salaId}`).set('Cookie', bia.cookie).expect(403);
    for (const u of [ana, bia]) await request(app).post(`/sala/${salaId}/entrar`).set('Cookie', u.cookie).expect(200);
    const lista = (await request(app).get('/sala/lista-usu').set('Cookie', bia.cookie).expect(200)).body;
    assert.equal(lista[0].participantes, 2);

    const conectar = async usuario => {
        const socket = client(url, { transports: ['websocket'], extraHeaders: { Cookie: usuario.cookie, Origin: config.origin }, reconnection: false });
        sockets.push(socket);
        await once(socket, 'connect');
        return socket;
    };
    const emitir = (socket, evento, dados) => new Promise((resolve, reject) => {
        socket.timeout(5000).emit(evento, dados, (error, resposta) => error ? reject(error) : resolve(resposta));
    });
    const s1 = await conectar(ana);
    const s2 = await conectar(bia);
    let estado = (await emitir(s1, 'mesa:entrar', { salaId })).estado;
    assert.equal((await emitir(s2, 'mesa:entrar', { salaId })).ok, true);
    const rodadaId = estado.rodadaId;
    const acao = (socket, acao, valor, rodada = rodadaId) => emitir(socket, 'mesa:acao', { salaId, rodadaId: rodada, acao, valor });

    const concorrentes = await Promise.all([acao(s1, 'apostar', 50), acao(s1, 'apostar', 50)]);
    assert.equal(concorrentes.filter(r => r.ok).length, 1);
    assert.equal((await jogo.obter(salaId, ana.id)).jogadores.find(j => j.eu).saldo, 950);
    falhar = true;
    assert.equal((await acao(s2, 'apostar', 100)).status, 502);
    assert.equal((await jogo.obter(salaId, bia.id)).jogadores.find(j => j.eu).saldo, 1000);
    falhar = false;
    const atualizacao = once(s1, 'mesa:estado');
    const aposta = await acao(s2, 'apostar', 100);
    assert.equal(aposta.ok, true);
    estado = aposta.estado;
    assert.equal((await atualizacao)[0].fase, 'jogando');
    assert.deepEqual(estado.dealer.cartas[1], { visivel: false, ordem: 1 });
    assert.ok(!JSON.stringify(estado).includes('deck-secreto'));
    assert.equal((await acao(s2, 'parar')).status, 409);

    const tardio = await jogo.entrar(salaId, caio);
    assert.equal(tardio.jogadores.find(j => j.eu).podeApostar, false);
    await assert.rejects(jogo.executar(salaId, caio.id, 'apostar', 50, rodadaId), { status: 409 });
    s1.disconnect();
    const reconstruido = await novoJogo().obter(salaId, ana.id);
    assert.equal(reconstruido.vez, 0);
    assert.equal(reconstruido.jogadores.find(j => j.eu).cartas.length, 2);
    const reconectado = await conectar(ana);
    const retomada = await emitir(reconectado, 'mesa:entrar', { salaId });
    assert.equal(retomada.estado.jogadores.find(j => j.eu).saldo, 950);
    assert.equal((await acao(reconectado, 'parar')).ok, true);
    const fim = await acao(s2, 'parar');
    assert.equal(fim.estado.fase, 'resultado');
    assert.equal(fim.estado.jogadores.find(j => j.nome === 'Ana').saldo, 1050);
    assert.equal(fim.estado.jogadores.find(j => j.nome === 'Bia').saldo, 1000);
    assert.equal((await acao(s2, 'parar')).status, 409);
    const [dealer] = await db.query('SELECT par_id FROM tb_turno WHERE rod_id = ? AND par_id IS NULL', [rodadaId]);
    assert.equal(dealer.par_id, null);
    const nova = await acao(s2, 'nova-rodada');
    assert.equal(nova.estado.rodada, 2);
    assert.equal(nova.estado.jogadores.find(j => j.nome === 'Caio').podeApostar, true);
    assert.equal((await acao(s2, 'apostar', 50)).status, 409);
    await request(app).post(`/sala/${salaId}/sair`).set('Cookie', ana.cookie).expect(200);
    await request(app).get(`/sala/${salaId}`).set('Cookie', ana.cookie).expect(403);
    const reentrada = await jogo.entrar(salaId, ana);
    assert.equal(reentrada.jogadores.find(j => j.eu).saldo, 1050);
    const [participantes] = await db.query('SELECT COUNT(*) AS total FROM tb_participante WHERE sal_id = ? AND usu_id = ?', [salaId, ana.id]);
    assert.equal(participantes.total, 1);

    const invalido = client(url, { transports: ['websocket'], auth: { token: 'demo' }, reconnection: false });
    sockets.push(invalido);
    const [erro] = await once(invalido, 'connect_error');
    assert.match(erro.message, /Sessão/);
});
