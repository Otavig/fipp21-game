import { readFile } from 'node:fs/promises';
import { configurar } from '../src/config.js';
import Database from '../src/db/database.js';

const db = new Database(configurar().database);
try {
    const sql = await readFile(new URL('../docs/db/sql-fipp21.sql', import.meta.url), 'utf8');
    const normalizar = tipo => tipo.toLowerCase().replaceAll('"', "'").replaceAll(/\s/g, '');
    const esperadas = new Map();
    for (const [, tabela, corpo] of sql.matchAll(/CREATE TABLE IF NOT EXISTS `([^`]+)`\s*\(([\s\S]*?)\)\s*ENGINE/g)) {
        const colunas = new Map();
        for (const [, coluna, tipo] of corpo.matchAll(/^\s*`([^`]+)`\s+((?:ENUM|DECIMAL)\([^)]*\)|\w+(?:\(\d+\))?)/gm)) colunas.set(coluna, normalizar(tipo));
        esperadas.set(tabela, colunas);
    }
    const tabelas = await db.query('SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()');
    const colunas = await db.query('SELECT TABLE_NAME, COLUMN_NAME, COLUMN_TYPE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()');
    const divergencias = [];
    for (const { TABLE_NAME: tabela } of tabelas) {
        if (!esperadas.has(tabela)) divergencias.push(`Tabela fora do modelo: ${tabela}`);
    }
    for (const [tabela, campos] of esperadas) {
        if (!tabelas.some(row => row.TABLE_NAME === tabela)) {
            divergencias.push(`Tabela ausente: ${tabela}`);
            continue;
        }
        const atuais = colunas.filter(row => row.TABLE_NAME === tabela);
        for (const [campo, tipo] of campos) {
            const atual = atuais.find(row => row.COLUMN_NAME === campo);
            if (!atual) divergencias.push(`Coluna ausente: ${tabela}.${campo}`);
            else if (normalizar(atual.COLUMN_TYPE) !== tipo) divergencias.push(`Tipo divergente: ${tabela}.${campo} (${atual.COLUMN_TYPE}; esperado ${tipo})`);
        }
        for (const atual of atuais) {
            if (!campos.has(atual.COLUMN_NAME)) divergencias.push(`Coluna fora do modelo: ${tabela}.${atual.COLUMN_NAME}`);
        }
    }
    if (divergencias.length) {
        console.error(divergencias.join('\n'));
        process.exitCode = 1;
    } else console.log('Modelo conferido: 7 tabelas, colunas e tipos iguais ao SQL do escopo.');
} finally { await db.close(); }
