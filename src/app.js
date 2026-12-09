import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { createRequire } from 'node:module';
import AuthMiddleware from './middlewares/authMiddleware.js';
import LoginController from './controllers/loginController.js';
import UsuarioController from './controllers/usuarioController.js';
import SalaController from './controllers/salaController.js';
import loginRouter from './routes/loginRouter.js';
import usuarioRouter from './routes/usuarioRouter.js';
import salaRouter from './routes/salaRouter.js';
const require = createRequire(import.meta.url);
const swagger = require('./swagger-output.json');

export default function createApp({ auth, jogo, config }) {
    const app = express();
    app.disable('x-powered-by');
    app.use(cors({ origin: config.origin, credentials: true }));
    app.use((req, res, next) => {
        if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.headers.origin && req.headers.origin !== config.origin) {
            return res.status(403).json({ msg: 'Origem não autorizada.' });
        }
        next();
    });
    app.use(express.json({ limit: '16kb' }));
    app.use(cookieParser());
    const middleware = new AuthMiddleware(auth);
    const cookie = { httpOnly: true, secure: config.secure, sameSite: 'lax', path: '/', maxAge: 8 * 60 * 60 * 1000 };
    app.use('/login', loginRouter(new LoginController(auth, cookie)));
    app.use('/usuario', usuarioRouter(new UsuarioController(auth), middleware));
    app.use('/sala', salaRouter(new SalaController(jogo), middleware));
    app.get('/docs.json', (req, res) => {
        // #swagger.ignore = true
        res.json(swagger);
    });
    app.use('/docs', swaggerUi.serve, swaggerUi.setup(swagger));
    app.use((req, res) => res.status(404).json({ msg: 'Rota não encontrada.' }));
    app.use((error, req, res, next) => {
        if (res.headersSent) return next(error);
        const status = error.status >= 400 && error.status <= 599 ? error.status : 500;
        if (status >= 500) console.error(error);
        res.status(status).json({ msg: status === 500 ? 'Erro interno do servidor.' : error.message });
    });
    return app;
}
