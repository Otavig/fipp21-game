import { Router } from 'express';
import tratar from '../utils/tratarRequisicao.js';

export default function loginRouter(controller) {
    const router = Router();
    router.post('/', tratar((req, res) => {
        // #swagger.tags = ['Login']
        // #swagger.summary = 'Autentica o usuário e grava o JWT em cookie httpOnly'
        // #swagger.security = []
        /* #swagger.requestBody = {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Login' } } }
        } */
        // #swagger.responses[200] = { description: 'Usuário, token JWT e cookie de sessão.' }
        // #swagger.responses[400] = { description: 'Dados inválidos.' }
        // #swagger.responses[401] = { description: 'E-mail ou senha incorretos.' }
        return controller.validar(req, res);
    }));
    router.post('/sair', tratar((req, res) => {
        // #swagger.tags = ['Login']
        // #swagger.summary = 'Apaga o cookie de sessão'
        // #swagger.security = []
        // #swagger.responses[200] = { description: 'Sessão encerrada no navegador.' }
        return controller.sair(req, res);
    }));
    return router;
}
