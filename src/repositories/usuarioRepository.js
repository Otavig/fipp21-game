import UsuarioEntity from '../entities/usuarioEntity.js';

export default class UsuarioRepository {
    constructor(database) { this.database = database; }

    async obterPorId(id) {
        const rows = await this.database.query('SELECT * FROM tb_usuario WHERE usu_id = ?', [id]);
        return rows[0] ? UsuarioEntity.toMap(rows[0]) : null;
    }

    async obterPorEmail(email) {
        const rows = await this.database.query('SELECT * FROM tb_usuario WHERE usu_email = ?', [email]);
        return rows[0] ? UsuarioEntity.toMap(rows[0]) : null;
    }

    async gravar(usuario) {
        const result = await this.database.query(
            'INSERT INTO tb_usuario (usu_nome, usu_email, usu_senha) VALUES (?, ?, ?)',
            [usuario.nome, usuario.email, usuario.senha],
        );
        usuario.id = result.insertId;
        return usuario;
    }
}
