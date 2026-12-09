import http from 'node:http';
import { Server } from 'socket.io';
import { configurar } from './src/config.js';
import Database from './src/db/database.js';
import UsuarioRepository from './src/repositories/usuarioRepository.js';
import SalaRepository from './src/repositories/salaRepository.js';
import JogoRepository from './src/repositories/jogoRepository.js';
import AuthController from './src/controllers/authController.js';
import JogoController from './src/controllers/jogoController.js';
import DeckApi from './src/integrations/deckApi.js';
import { PagamentoBlackjack } from './src/utils/pagamentoBlackjack.js';
import createApp from './src/app.js';
import socketInit from './src/sockets/socket.js';

const config = configurar();
const database = new Database(config.database);
await database.query('SELECT 1');
const auth = new AuthController(new UsuarioRepository(database), config.secret);
const jogo = new JogoController(database, new SalaRepository(database), new JogoRepository(database), new DeckApi(), new PagamentoBlackjack());
const server = http.createServer(createApp({ auth, jogo, config }));
const io = new Server(server, { cors: { origin: config.origin, credentials: true } });
socketInit(io, auth, jogo, config.origin);
server.listen(config.port, () => console.log(`FIPP21: http://localhost:${config.port} | Swagger: /docs`));

for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => io.close(async () => {
        await database.close();
        process.exit(0);
    }));
}
