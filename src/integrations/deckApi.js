import AppError from '../errors/appError.js';

export default class DeckApi {
    constructor(fetcher = fetch) { this.fetch = fetcher; }

    async request(path) {
        try {
            const response = await this.fetch(`https://deckofcardsapi.com/api/deck/${path}`, { signal: AbortSignal.timeout(8000) });
            if (!response.ok) throw new Error('HTTP inválido');
            const data = await response.json();
            if (!data.success) throw new Error('Baralho indisponível');
            return data;
        } catch {
            throw new AppError(502, 'Não foi possível consultar o baralho. Tente novamente.');
        }
    }

    async criar() {
        const data = await this.request('new/shuffle/?deck_count=1');
        if (typeof data.deck_id !== 'string') throw new AppError(502, 'Baralho inválido.');
        return { id: data.deck_id, restantes: data.remaining };
    }

    async comprar(id, quantidade) {
        const data = await this.request(`${encodeURIComponent(id)}/draw/?count=${quantidade}`);
        if (!Array.isArray(data.cards) || data.cards.length !== quantidade) throw new AppError(502, 'Cartas insuficientes no baralho.');
        return {
            restantes: data.remaining,
            cartas: data.cards.map(carta => ({
                codigo: carta.code, imagem: carta.image, naipe: carta.suit,
                valor: carta.value === 'ACE' ? 11 : ['KING', 'QUEEN', 'JACK'].includes(carta.value) ? 10 : Number(carta.value),
                visivel: true,
            })),
        };
    }
}
