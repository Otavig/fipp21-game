import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { once, EventEmitter } from 'node:events';
import { setTimeout } from 'node:timers/promises';
import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';
import { io as client } from 'socket.io-client';
import AuthController from '../src/controllers/authController.js';
import socketInit from '../src/sockets/socket.js';

const secret = 'segredo-exclusivo-dos-testes-de-expiracao-123456789';

async function ambiente(t) {
    const auth = new AuthController({ obterPorId: async id => ({ id, nome: 'Jogador', email: 'jogador@example.com' }) }, secret);
    const estado = { salaId: 1, rodadaId: 1, fase: 'apostando' };
    const jogo = { eventos: new EventEmitter(), id: Number, obter: async () => estado, executar: async () => estado };
    const server = http.createServer();
    const io = new Server(server);
    socketInit(io, auth, jogo, 'http://localhost:3000');
    server.listen(0);
    await once(server, 'listening');
    const sockets = [];
    t.after(async () => {
        sockets.forEach(s => s.disconnect());
        await new Promise(resolve => io.close(resolve));
    });
    const conectar = async token => {
        const socket = client(`http://localhost:${server.address().port}`, { transports: ['websocket'], auth: { token }, reconnection: false });
        sockets.push(socket);
        await new Promise((resolve, reject) => { socket.once('connect', resolve); socket.once('connect_error', reject); });
        return socket;
    };
    const emitir = (socket, evento, dados) => new Promise((resolve, reject) => {
        socket.timeout(5000).emit(evento, dados, (erro, resposta) => erro ? reject(erro) : resolve(resposta));
    });
    return { jogo, estado, conectar, emitir };
}

test('socket expirado não age nem recebe estado; sessão válida continua recebendo', { timeout: 10000 }, async t => {
    const { jogo, estado, conectar, emitir } = await ambiente(t);
    const valido = await conectar(jwt.sign({ id: 1 }, secret, { expiresIn: '1h' }));
    const token = jwt.sign({ id: 2 }, secret, { expiresIn: 2 });
    const curto = await conectar(token);
    assert.equal((await emitir(valido, 'mesa:entrar', { salaId: 1 })).ok, true);
    assert.equal((await emitir(curto, 'mesa:entrar', { salaId: 1 })).ok, true);
    await setTimeout(Math.max(0, jwt.decode(token).exp * 1000 - Date.now() + 50));
    let acoes = 0;
    jogo.executar = async () => { acoes++; return estado; };
    const resposta = await emitir(curto, 'mesa:acao', { salaId: 1, rodadaId: 1, acao: 'apostar', valor: 1 });
    assert.equal(resposta.status, 401);
    assert.equal(acoes, 0);
    const recebidos = [];
    curto.on('mesa:estado', e => recebidos.push(e));
    const atualizacao = once(valido, 'mesa:estado');
    const saida = once(curto, 'mesa:saiu');
    const desconexao = once(curto, 'disconnect');
    jogo.eventos.emit('mesa:alterada', { dados: { id: 1, rodada: { id: 1 } }, estado: () => estado });
    assert.deepEqual((await atualizacao)[0], estado);
    await saida;
    assert.equal((await desconexao)[0], 'io server disconnect');
    assert.deepEqual(recebidos, []);
});

test('token que expira durante a entrada não recebe estado nem confirmação autorizada', { timeout: 10000 }, async t => {
    const { jogo, estado, conectar, emitir } = await ambiente(t);
    const token = jwt.sign({ id: 1 }, secret, { expiresIn: 2 });
    const socket = await conectar(token);
    const recebidos = [];
    socket.on('mesa:estado', e => recebidos.push(e));
    let consultas = 0;
    jogo.obter = async () => {
        if (++consultas === 2) await setTimeout(Math.max(0, jwt.decode(token).exp * 1000 - Date.now() + 50));
        return estado;
    };
    const resposta = await emitir(socket, 'mesa:entrar', { salaId: 1 });
    assert.equal(resposta.ok, false);
    assert.equal(resposta.status, 401);
    assert.equal(resposta.estado, undefined);
    assert.deepEqual(recebidos, []);
});

test('token que expira durante uma ação não recebe o estado no callback', { timeout: 10000 }, async t => {
    const { jogo, estado, conectar, emitir } = await ambiente(t);
    const token = jwt.sign({ id: 1 }, secret, { expiresIn: 2 });
    const socket = await conectar(token);
    assert.equal((await emitir(socket, 'mesa:entrar', { salaId: 1 })).ok, true);
    jogo.executar = async () => {
        await setTimeout(Math.max(0, jwt.decode(token).exp * 1000 - Date.now() + 50));
        return estado;
    };
    const resposta = await emitir(socket, 'mesa:acao', { salaId: 1, rodadaId: 1, acao: 'apostar', valor: 1 });
    assert.equal(resposta.ok, false);
    assert.equal(resposta.status, 401);
    assert.equal(resposta.estado, undefined);
});
