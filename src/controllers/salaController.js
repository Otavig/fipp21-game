export default class SalaController {
    constructor(jogo) { this.jogo = jogo; }

    listarPorUsu = async (req, res) => { res.json(await this.jogo.listar(req.login.id)); };
    criarSala = async (req, res) => { res.status(201).json(await this.jogo.criar(req.login.id, req.body.nome)); };
    entrar = async (req, res) => { res.json(await this.jogo.entrar(req.params.id, req.login)); };
    estado = async (req, res) => { res.json(await this.jogo.obter(req.params.id, req.login.id)); };
    sair = async (req, res) => { res.json(await this.jogo.sair(req.params.id, req.login.id)); };
}
