import BaseEntity from "./baseEntity.js";
import { exigir } from '../errors/appError.js';

export default class SalaEntity extends BaseEntity{
    #salId;
    #salNome;
    #usuId;
    #status

    get salId() { return this.#salId }
    set salId(id) { this.#salId = id }

    get salNome() { return this.#salNome }
    set salNome(nome) { this.#salNome = nome }
 
    get usuId() { return this.#usuId }
    set usuId(usuId) { this.#usuId = usuId }

    get status(){return this.#status}
    set status(s){this.#status = s}

    constructor(salId, salNome, usuId) {
        super();
        this.#salId = salId;
        this.#salNome = typeof salNome === 'string' ? salNome.trim() : salNome;
        this.#usuId = usuId;
    }

    static toMap(row) {
        return new SalaEntity(
            row["sal_id"],
            row["sal_nome"],
            row["usu_id"]
        )
    }

    validar() {
        exigir(typeof this.#salNome === 'string' && this.#salNome.length > 0 && this.#salNome.length <= 200, 400, 'Nome da sala inválido.');
        SalaEntity.validarId(this.#usuId);
        return true;
    }

    static validarId(valor) {
        const id = Number(valor);
        exigir(Number.isSafeInteger(id) && id > 0, 400, 'Código da sala inválido.');
        return id;
    }

 
}
