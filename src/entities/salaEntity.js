import BaseEntity from "./baseEntity";

export default class SalaEntity extends BaseEntity{
    #salId;
    #salNome;
    #usuId;
    #status

    get salId() { this.#salId }
    set salId(id) { this.#salId = id }

    get salNome() { this.#salNome }
    set salNome(nome) { this.#salNome = nome }
 
    get usuId() { this.#usuId }
    set usuId(usuId) { this.#usuId = usuId }

    get status(){this.#status}
    set status(s){this.#status = s}

    constructor(salId, salNome, usuId) {
        super();
        this.#salId = salId;
        this.#salNome = salNome;
        this.#usuId = usuId;
    }

    static toMap(row) {
        return new SalaEntity(
            row["sal_id"],
            row["sal_nome"],
            row["usu_id"]
        )
    }

 
}