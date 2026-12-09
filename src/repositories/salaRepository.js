export default class SalaRepository {
    constructor(database) { this.database = database; }

    async bloquear(id, db) {
        const rows = await db.query('SELECT sal_id FROM tb_sala WHERE sal_id = ? FOR UPDATE', [id]);
        return rows.length > 0;
    }

    async criar(sala) {
        const result = await this.database.query('INSERT INTO tb_sala (sal_nome, usu_id) VALUES (?, ?)', [sala.salNome, sala.usuId]);
        return result.insertId;
    }

    async listarPorUsu(usuarioId) {
        return this.database.query(`
            SELECT s.sal_id AS salId, s.sal_nome AS salNome,
                (SELECT COUNT(*) FROM tb_participante p WHERE p.sal_id = s.sal_id AND p.par_dtsaida IS NULL) AS participantes,
                CASE WHEN EXISTS (SELECT 1 FROM tb_rodada r WHERE r.sal_id = s.sal_id AND r.rod_dtfim IS NULL)
                    THEN 'Em andamento' ELSE 'Aguardando' END AS status
            FROM tb_sala s
            WHERE s.usu_id = ? OR EXISTS (
                SELECT 1 FROM tb_participante p WHERE p.sal_id = s.sal_id AND p.usu_id = ? AND p.par_dtsaida IS NULL)
            ORDER BY s.sal_id DESC`, [usuarioId, usuarioId]);
    }
}
