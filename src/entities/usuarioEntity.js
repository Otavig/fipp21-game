import BaseEntity from "./baseEntity.js";
import { exigir } from '../errors/appError.js';

export default class UsuarioEntity extends BaseEntity {
    #id;
    #nome;
    #email;
    #senha;

    get id()    { return this.#id };    set id(id) { this.#id = id };
    get nome()  { return this.#nome };  set nome(nome) { this.#nome = nome };
    get email() { return this.#email }; set email(email) { this.#email = email };
    get senha() { return this.#senha }; set senha(senha) { this.#senha = senha };

  constructor(id, nome, email, senha) {
        super();
        this.#id = id;
        this.#nome = typeof nome === 'string' ? nome.trim() : nome;
        this.#email = typeof email === 'string' ? email.trim().toLowerCase() : email;
        this.#senha = senha;
    }

    validar() {
        exigir(typeof this.#nome === 'string' && this.#nome.length > 0 && this.#nome.length <= 100, 400, 'Nome inválido.');
        exigir(typeof this.#email === 'string' && this.#email.length <= 100 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.#email), 400, 'E-mail inválido.');
        exigir(typeof this.#senha === 'string' && this.#senha.length >= 6 && this.#senha.length <= 128, 400, 'A senha deve ter entre 6 e 128 caracteres.');
        return true;
    }

    validarLogin() {
        exigir(typeof this.#email === 'string' && typeof this.#senha === 'string' && this.#senha.length <= 128, 400, 'Informe e-mail e senha.');
        return true;
    }

    toJSON() {
        return { id: this.#id, nome: this.#nome, email: this.#email };
    }

    static toMap(row) {
        return new UsuarioEntity(
            row["usu_id"],
            row["usu_nome"],
            row["usu_email"],
            row["usu_senha"]
        )
    }
}
