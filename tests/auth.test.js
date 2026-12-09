import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import AuthController from '../src/controllers/authController.js';
import createApp from '../src/app.js';
import UsuarioEntity from '../src/entities/usuarioEntity.js';

function fixture() {
    const rows = [];
    const usuarios = {
        obterPorId: async id => rows.find(u => u.id === id),
        obterPorEmail: async email => rows.find(u => u.email === email),
        gravar: async u => { u.id = rows.length + 1; rows.push(u); },
    };
    const secret = 'segredo-de-teste-com-pelo-menos-32-caracteres';
    const auth = new AuthController(usuarios, secret);
    const app = createApp({ auth, jogo: {}, config: { origin: 'http://localhost:3000', secure: false } });
    return { rows, auth, app, secret };
}

test('cadastro público, login, cookie, sessão e logout', async () => {
    const { app, rows } = fixture();
    const agent = request.agent(app);
    const cadastro = await agent.post('/usuario').send({ nome: ' João ', email: 'JOAO@example.com', senha: '123456' }).expect(201);
    assert.deepEqual(cadastro.body, { id: 1, nome: 'João', email: 'joao@example.com' });
    assert.equal(rows[0].senha, '123456');
    assert.equal(JSON.parse(JSON.stringify(rows[0])).senha, undefined);
    const login = await agent.post('/login').send({ email: 'joao@example.com', senha: '123456' }).expect(200);
    assert.match(login.headers['set-cookie'][0], /HttpOnly/);
    assert.match(login.headers['set-cookie'][0], /SameSite=Lax/);
    assert.equal((await agent.get('/usuario/me').expect(200)).body.id, 1);
    await agent.post('/login/sair').expect(200);
    await agent.get('/usuario/me').expect(401);
});

test('erros de cadastro e credenciais não expõem a senha', async () => {
    const { app } = fixture();
    await request(app).post('/usuario').send({ nome: '', email: 'x', senha: '1' }).expect(400);
    await request(app).post('/usuario').send({ nome: 'Ana', email: 'ana@example.com', senha: 'abcdef' }).expect(201);
    await request(app).post('/usuario').send({ nome: 'Ana', email: 'ANA@example.com', senha: 'abcdef' }).expect(409);
    for (const email of ['ana@example.com', 'inexistente@example.com']) {
        const response = await request(app).post('/login').send({ email, senha: 'errada' }).expect(401);
        assert.equal(response.body.msg, 'E-mail ou senha incorretos.');
    }
    await request(app).post('/usuario').set('Origin', 'https://invasor.example').send({}).expect(403);
    await request(app).post('/login').set('Content-Type', 'application/json').send('{quebrado').expect(400);
});

test('JWT expirado, adulterado e inexistente não acessam a área restrita', async () => {
    const { app, secret } = fixture();
    const expired = jwt.sign({ id: 1 }, secret, { expiresIn: -1 });
    await request(app).get('/usuario/me').set('Authorization', `Bearer ${expired}`).expect(401);
    await request(app).get('/sala/lista-usu').set('Cookie', 'token=demo').expect(401);
    await request(app).get('/sala/lista-usu').expect(401);
    const doc = await request(app).get('/docs.json').expect(200);
    assert.ok(doc.body.paths['/sala/{id}/entrar']);
    assert.equal(Object.keys(doc.body.paths).length, 9);
    assert.deepEqual(doc.body.servers, [{ url: '/' }]);
    assert.deepEqual(doc.body.paths['/usuario/'].post.security, []);
    assert.equal(doc.body.paths['/usuario/'].post.responses[409].description, 'E-mail já cadastrado.');
    assert.equal(doc.body.paths['/sala/{id}'].get.parameters.find(p => p.name === 'id').schema.type, 'integer');
    assert.deepEqual(doc.body.components.schemas.Cadastro.required, ['nome', 'email', 'senha']);
    assert.equal(doc.body.components.schemas.Cadastro.properties.senha.minLength, 6);
    assert.deepEqual(new UsuarioEntity(1, 'Ana', 'ana@example.com', 'segredo').toJSON(), { id: 1, nome: 'Ana', email: 'ana@example.com' });
});
