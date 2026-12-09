import { readFile } from 'node:fs/promises';
import { configurar } from '../src/config.js';
import Database from '../src/db/database.js';

const db = new Database(configurar().database);
try {
    const executar = async file => {
        const sql = (await readFile(new URL(file, import.meta.url), 'utf8')).replace(/--[^\n]*/g, '');
        for (const statement of sql.split(';').map(s => s.trim()).filter(Boolean)) {
            if (!/^(CREATE DATABASE|USE )/i.test(statement)) await db.query(statement);
        }
    };
    await executar('../docs/db/sql-fipp21.sql');
    for (const [tabela, nome, colunas] of [
        ['tb_usuario', 'uq_usuario_email', 'usu_email'],
        ['tb_participante', 'uq_participante_sala_usuario', 'sal_id, usu_id'],
    ]) {
        const [indice] = await db.query('SELECT INDEX_NAME FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND INDEX_NAME = ?', [tabela, nome]);
        if (!indice) await db.query(`ALTER TABLE ${tabela} ADD CONSTRAINT ${nome} UNIQUE (${colunas})`);
    }
    console.log('Banco atualizado.');
} finally { await db.close(); }
