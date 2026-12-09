import mysql from 'mysql2/promise';

export default class Database {
    static #instance;
    #pool;

    constructor(config) {
        if (Database.#instance) return Database.#instance;
        this.#pool = mysql.createPool(config);
        Database.#instance = this;
    }

    async query(sql, values = []) {
        return (await this.#pool.execute(sql, values))[0];
    }

    async transaction(operation) {
        const connection = await this.#pool.getConnection();
        try {
            await connection.query('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
            await connection.beginTransaction();
            const result = await operation({
                query: async (sql, values = []) => (await connection.execute(sql, values))[0],
            });
            await connection.commit();
            return result;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    async close() {
        await this.#pool.end();
        Database.#instance = undefined;
    }
}
