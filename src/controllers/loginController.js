export default class LoginController {
    constructor(auth, cookie) { Object.assign(this, { auth, cookie }); }

    validar = async (req, res) => {
        const sessao = await this.auth.login(req.body);
        res.cookie('token', sessao.token, this.cookie);
        res.json(sessao);
    };

    sair = async (req, res) => {
        res.clearCookie('token', { ...this.cookie, maxAge: undefined });
        res.json({ ok: true });
    };
}
