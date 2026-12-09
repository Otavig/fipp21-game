export default {
    info: {
        title: 'API FIPP21',
        version: '1.0.0',
        description: 'Plataforma multiplayer de Blackjack. Os eventos Socket.IO estão documentados em docs/backend.md.',
    },
    servers: [{ url: '/' }],
    security: [{ cookieAuth: [] }, { bearerAuth: [] }],
    components: {
        securitySchemes: {
            cookieAuth: { type: 'apiKey', in: 'cookie', name: 'token' },
            bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        },
        '@schemas': {
            Cadastro: {
                type: 'object', required: ['nome', 'email', 'senha'],
                properties: {
                    nome: { type: 'string', minLength: 1, maxLength: 100 },
                    email: { type: 'string', format: 'email', maxLength: 100 },
                    senha: { type: 'string', minLength: 6, maxLength: 128 },
                },
            },
            Login: {
                type: 'object', required: ['email', 'senha'],
                properties: { email: { type: 'string' }, senha: { type: 'string', maxLength: 128 } },
            },
            Sala: {
                type: 'object', required: ['nome'],
                properties: { nome: { type: 'string', minLength: 1, maxLength: 200 } },
            },
        },
    },
};
