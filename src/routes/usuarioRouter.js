import { Router } from 'express';
import tratar from '../utils/tratarRequisicao.js';

export default function usuarioRouter(controller, auth) {
    const router = Router();
    router.post('/', tratar((req, res) => {
        // #swagger.tags = ['Usuário']
        // #swagger.summary = 'Cadastra um novo usuário'
        // #swagger.security = []
        /* #swagger.requestBody = {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Cadastro' } } }
        } */
        // #swagger.responses[201] = { description: 'Usuário cadastrado, sem retornar a senha.' }
        // #swagger.responses[400] = { description: 'Dados inválidos.' }
        // #swagger.responses[409] = { description: 'E-mail já cadastrado.' }
        return controller.cadastrar(req, res);
    }));
    router.get('/me', auth.validar, tratar((req, res) => {
        // #swagger.tags = ['Usuário']
        // #swagger.summary = 'Obtém o usuário autenticado'
        // #swagger.responses[200] = { description: 'Dados públicos do usuário.' }
        // #swagger.responses[401] = { description: 'Sessão inválida ou expirada.' }
        return controller.atual(req, res);
    }));
    return router;
}
