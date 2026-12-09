export default class UsuarioController {
    constructor(auth) { this.auth = auth; }

    cadastrar = async (req, res) => {
        res.status(201).json(await this.auth.cadastrar(req.body));
    };

    atual = async (req, res) => { res.json(req.login); };
}
