import 'dotenv/config';

export function configurar(env = process.env) {
    const secret = env.JWT_SECRET;
    if (!secret || secret.length < 32) throw new Error('Defina JWT_SECRET com pelo menos 32 caracteres.');
    return {
        port: Number(env.PORT || 5000),
        origin: env.CLIENT_URL || 'http://localhost:3000',
        secret,
        secure: env.NODE_ENV === 'production',
        database: {
            host: env.DB_HOST || 'localhost', port: Number(env.DB_PORT || 3306),
            database: env.DB_NAME || 'blackjack', user: env.DB_USER || 'admin',
            password: env.DB_PASSWORD || 'admin', connectionLimit: 10, decimalNumbers: true,
            allowPublicKeyRetrieval: env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true',
        },
    };
}
