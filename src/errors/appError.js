export default class AppError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

export function exigir(condicao, status, mensagem) {
    if (!condicao) throw new AppError(status, mensagem);
}
