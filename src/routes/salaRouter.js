import { Router } from 'express';
import tratar from '../utils/tratarRequisicao.js';

export default function salaRouter(controller, auth) {
    const router = Router();
    router.use(auth.validar);

    router.get('/lista-usu', tratar((req, res) => {
        // #swagger.tags = ['Sala']
        // #swagger.summary = 'Lista as salas criadas pelo usuário ou com participação ativa'
        // #swagger.responses[200] = { description: 'Lista de salas; retorna [] quando vazia.' }
        // #swagger.responses[401] = { description: 'Sessão inválida ou expirada.' }
        return controller.listarPorUsu(req, res);
    }));
    router.post('/', tratar((req, res) => {
        // #swagger.tags = ['Sala']
        // #swagger.summary = 'Cria uma nova sala de jogo'
        /* #swagger.requestBody = {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Sala' } } }
        } */
        // #swagger.responses[201] = { description: 'Sala criada; retorna codigoSala.' }
        // #swagger.responses[400] = { description: 'Nome da sala inválido.' }
        // #swagger.responses[401] = { description: 'Sessão inválida ou expirada.' }
        return controller.criarSala(req, res);
    }));
    router.post('/:id/entrar', tratar((req, res) => {
        // #swagger.tags = ['Sala']
        // #swagger.summary = 'Entra na sala ou reconecta preservando o saldo'
        // #swagger.parameters['id'] = { in: 'path', required: true, '@schema': { type: 'integer', minimum: 1 }, description: 'Código da sala.' }
        // #swagger.responses[200] = { description: 'Estado atual da mesa para o participante.' }
        // #swagger.responses[400] = { description: 'Código inválido.' }
        // #swagger.responses[401] = { description: 'Sessão inválida ou expirada.' }
        // #swagger.responses[404] = { description: 'Sala não encontrada.' }
        return controller.entrar(req, res);
    }));
    router.get('/:id', tratar((req, res) => {
        // #swagger.tags = ['Sala']
        // #swagger.summary = 'Obtém o estado da mesa para um participante ativo'
        // #swagger.parameters['id'] = { in: 'path', required: true, '@schema': { type: 'integer', minimum: 1 }, description: 'Código da sala.' }
        // #swagger.responses[200] = { description: 'Estado da mesa, sem os dados da carta oculta.' }
        // #swagger.responses[400] = { description: 'Código inválido.' }
        // #swagger.responses[401] = { description: 'Sessão inválida ou expirada.' }
        // #swagger.responses[403] = { description: 'Usuário sem participação ativa.' }
        // #swagger.responses[404] = { description: 'Sala não encontrada.' }
        return controller.estado(req, res);
    }));
    router.post('/:id/sair', tratar((req, res) => {
        // #swagger.tags = ['Sala']
        // #swagger.summary = 'Sai da sala e encerra a participação'
        // #swagger.description = 'Antes da distribuição devolve a aposta; depois, considera desistência.'
        // #swagger.parameters['id'] = { in: 'path', required: true, '@schema': { type: 'integer', minimum: 1 }, description: 'Código da sala.' }
        // #swagger.responses[200] = { description: 'Participação encerrada.' }
        // #swagger.responses[400] = { description: 'Código inválido.' }
        // #swagger.responses[401] = { description: 'Sessão inválida ou expirada.' }
        // #swagger.responses[403] = { description: 'Usuário sem participação ativa.' }
        // #swagger.responses[404] = { description: 'Sala não encontrada.' }
        // #swagger.responses[502] = { description: 'Falha na API de cartas ao avançar o jogo; a saída não foi concluída.' }
        return controller.sair(req, res);
    }));
    return router;
}
