export default class AuthMiddleware {
    constructor(auth) { this.auth = auth; }

    validar = async (req, res, next) => {
        try {
            const bearer = req.headers.authorization?.match(/^Bearer (.+)$/i)?.[1];
            req.login = await this.auth.autenticar(bearer || req.cookies?.token);
            next();
        } catch (error) { next(error); }
    };
}
