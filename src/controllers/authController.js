import jwt from 'jsonwebtoken';
import UsuarioEntity from '../entities/usuarioEntity.js';
import { exigir } from '../errors/appError.js';

const publico = ({ id, nome, email }) => ({ id, nome, email });

export default class AuthController {
    constructor(usuarios, secret) {
        this.usuarios = usuarios;
        this.secret = secret;
    }

    async cadastrar({ nome, email, senha } = {}) {
        const usuario = new UsuarioEntity(0, nome, email, senha);
        usuario.validar();
        exigir(!await this.usuarios.obterPorEmail(usuario.email), 409, 'E-mail já cadastrado.');
        try {
            await this.usuarios.gravar(usuario);
        } catch (error) {
            exigir(error.code !== 'ER_DUP_ENTRY', 409, 'E-mail já cadastrado.');
            throw error;
        }
        return publico(usuario);
    }

    async login({ email, senha } = {}) {
        const credenciais = new UsuarioEntity(0, null, email, senha);
        credenciais.validarLogin();
        const usuario = await this.usuarios.obterPorEmail(credenciais.email);
        exigir(usuario && usuario.senha === credenciais.senha, 401, 'E-mail ou senha incorretos.');
        return {
            usuario: publico(usuario),
            token: jwt.sign(publico(usuario), this.secret, { expiresIn: '8h', algorithm: 'HS256' }),
        };
    }

    validarToken(token) {
        try {
            return jwt.verify(token, this.secret, { algorithms: ['HS256'] });
        } catch {
            exigir(false, 401, 'Sessão inválida ou expirada.');
        }
    }

    async autenticar(token) {
        const payload = this.validarToken(token);
        const usuario = await this.usuarios.obterPorId(payload.id);
        exigir(usuario, 401, 'Sessão inválida.');
        return publico(usuario);
    }
}
