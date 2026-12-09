import cookie from 'cookie';
import { exigir } from '../errors/appError.js';

export default function socketInit(io, auth, jogo, origin) {
    io.use(async (socket, next) => {
        try {
            const requestOrigin = socket.handshake.headers.origin;
            exigir(!requestOrigin || requestOrigin === origin, 403, 'Origem não autorizada.');
            const cookies = cookie.parse(socket.handshake.headers.cookie || '');
            socket.data.token = socket.handshake.auth?.token || cookies.token;
            socket.data.usuario = await auth.autenticar(socket.data.token);
            next();
        } catch (error) { next(new Error(error.status < 500 ? error.message : 'Erro interno.')); }
    });

    const publicar = mesa => {
        for (const socket of io.sockets.sockets.values()) {
            if (!socket.rooms.has(`sala:${mesa.dados.id}`)) continue;
            try {
                auth.validarToken(socket.data.token);
                socket.emit('mesa:estado', { ...mesa.estado(socket.data.usuario.id), rodadaId: mesa.dados.rodada?.id });
            } catch (error) {
                socket.leave(`sala:${mesa.dados.id}`);
                socket.emit('mesa:saiu');
                if (error.status === 401) socket.disconnect(true);
            }
        }
    };
    jogo.eventos.on('mesa:alterada', publicar);
    io.on('close', () => jogo.eventos.off('mesa:alterada', publicar));

    io.on('connection', socket => {
        const registrar = (evento, handler) => socket.on(evento, async (data, responder) => {
            try {
                await auth.autenticar(socket.data.token);
                exigir(data && typeof data === 'object', 400, 'Requisição inválida.');
                const estado = await handler(data);
                auth.validarToken(socket.data.token);
                if (typeof responder === 'function') responder({ ok: true, estado });
            } catch (error) {
                if (!error.status) console.error(error);
                if (typeof responder === 'function') responder({ ok: false, status: error.status || 500, msg: error.status ? error.message : 'Erro interno.' });
            }
        });

        registrar('mesa:entrar', async ({ salaId }) => {
            const id = jogo.id(salaId);
            await jogo.obter(id, socket.data.usuario.id);
            for (const room of socket.rooms) if (room.startsWith('sala:')) await socket.leave(room);
            await socket.join(`sala:${id}`);
            const estado = await jogo.obter(id, socket.data.usuario.id);
            auth.validarToken(socket.data.token);
            socket.emit('mesa:estado', estado);
            return estado;
        });
        registrar('mesa:acao', async ({ salaId, acao, valor, rodadaId }) => {
            exigir(socket.rooms.has(`sala:${jogo.id(salaId)}`), 403, 'Conecte-se à sala.');
            return jogo.executar(salaId, socket.data.usuario.id, acao, valor, rodadaId);
        });
    });
}
