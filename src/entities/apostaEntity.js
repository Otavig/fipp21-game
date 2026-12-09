import BaseEntity from './baseEntity.js';
import { exigir } from '../errors/appError.js';

export default class ApostaEntity extends BaseEntity {
    #apoId;
    #apoValor;
    #parId;
    #rodId;

    get apoId() { return this.#apoId; }
    get apoValor() { return this.#apoValor; }
    get parId() { return this.#parId; }
    get rodId() { return this.#rodId; }

    constructor(apoId, apoValor, parId, rodId) {
        super();
        this.#apoId = apoId;
        this.#apoValor = apoValor;
        this.#parId = parId;
        this.#rodId = rodId;
    }

    validar(saldo) {
        const valor = this.#apoValor;
        exigir(typeof valor === 'number' && Number.isFinite(valor) && valor > 0 && valor <= saldo && Math.abs(valor * 100 - Math.round(valor * 100)) < 1e-8, 400, 'Aposta inválida.');
        return true;
    }

    static toMap(row) {
        return new ApostaEntity(row.apo_id, Number(row.apo_valor), row.par_id, row.rod_id);
    }
}
