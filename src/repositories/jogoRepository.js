import MesaEntity from '../entities/mesaEntity.js';
import TurnoEntity from '../entities/turnoEntity.js';

export default class JogoRepository {
    constructor(database) { this.database = database; }

    async adicionarParticipante(salaId, usuarioId, ordem, db) {
        const result = await db.query(`
            INSERT INTO tb_participante (par_dtentrada, par_ordem, par_saldo, sal_id, usu_id)
            VALUES (NOW(), ?, 1000, ?, ?)`, [ordem, salaId, usuarioId]);
        return result.insertId;
    }

    async carregar(id, db = this.database) {
        const [sala] = await db.query('SELECT * FROM tb_sala WHERE sal_id = ?', [id]);
        if (!sala) return null;
        const rows = await db.query('SELECT p.*, u.usu_nome FROM tb_participante p JOIN tb_usuario u ON u.usu_id = p.usu_id WHERE p.sal_id = ? ORDER BY p.par_ordem, p.par_id', [id]);
        const [round] = await db.query('SELECT r.*, (SELECT COUNT(*) FROM tb_rodada WHERE sal_id = ?) AS numero FROM tb_rodada r WHERE r.sal_id = ? ORDER BY rod_id DESC LIMIT 1', [id, id]);
        if (round) {
            const apostas = await db.query('SELECT * FROM tb_aposta WHERE rod_id = ?', [round.rod_id]);
            const turnos = await db.query('SELECT * FROM tb_turno WHERE rod_id = ?', [round.rod_id]);
            const cartas = await db.query('SELECT * FROM tb_carta WHERE rod_id = ? ORDER BY car_ordem, car_id', [round.rod_id]);
            return MesaEntity.toMap(sala, rows, round, apostas, turnos, cartas);
        }
        return MesaEntity.toMap(sala, rows, null);
    }

    async salvar(dados, db) {
        for (const j of dados.jogadores) {
            await db.query('UPDATE tb_participante SET par_saldo = ?, par_dtsaida = IF(?, NULL, COALESCE(par_dtsaida, NOW())) WHERE par_id = ?', [j.saldo, j.ativo ? 1 : 0, j.id]);
        }
        const r = dados.rodada;
        if (!r) return;
        if (!r.id) {
            const result = await db.query('INSERT INTO tb_rodada (sal_id, rod_dtinicio) VALUES (?, NOW())', [dados.id]);
            r.id = result.insertId;
        }
        await db.query('UPDATE tb_rodada SET rod_codigobaralho = ?, rod_dtfim = IF(? = \'resultado\', COALESCE(rod_dtfim, NOW()), NULL) WHERE rod_id = ?', [r.baralho?.id ?? null, r.fase, r.id]);
        for (const table of ['tb_carta', 'tb_aposta', 'tb_turno']) await db.query(`DELETE FROM ${table} WHERE rod_id = ?`, [r.id]);
        const gravarCartas = async (cartas, participante) => {
            for (const [ordem, c] of cartas.entries()) {
                await db.query('INSERT INTO tb_carta (car_codigo, car_imagem, car_ordem, car_visivel, car_valor, car_naipe, par_id, rod_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [c.codigo, c.imagem, ordem, c.visivel ? 'S' : 'N', c.valor, c.naipe, participante, r.id]);
            }
        };
        for (const j of dados.jogadores.filter(j => j.inRound)) {
            const turno = TurnoEntity.doJogador(j, r.id, r.fase);
            await db.query('INSERT INTO tb_turno (tur_somacartas, tur_status, par_id, rod_id) VALUES (?, ?, ?, ?)', [turno.turSomacartas, turno.turStatus, turno.parId, turno.rodId]);
            if (j.aposta) await db.query('INSERT INTO tb_aposta (apo_valor, par_id, rod_id) VALUES (?, ?, ?)', [j.aposta, j.id, r.id]);
            await gravarCartas(j.cartas, j.id);
        }
        if (r.dealer.length) {
            const turno = TurnoEntity.doDealer(r);
            await db.query('INSERT INTO tb_turno (tur_somacartas, tur_status, par_id, rod_id) VALUES (?, ?, NULL, ?)', [turno.turSomacartas, turno.turStatus, turno.rodId]);
            await gravarCartas(r.dealer, null);
        }
    }
}
