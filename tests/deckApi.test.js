import test from 'node:test';
import assert from 'node:assert/strict';
import DeckApi from '../src/integrations/deckApi.js';

test('baralho usa a API externa e normaliza ás e figuras', async () => {
    const urls = [];
    const api = new DeckApi(async url => {
        urls.push(url);
        return { ok: true, json: async () => url.includes('new/shuffle')
            ? { success: true, deck_id: 'teste', remaining: 52 }
            : { success: true, remaining: 50, cards: [
                { code: 'AS', value: 'ACE', suit: 'SPADES', image: 'as.png' },
                { code: 'KH', value: 'KING', suit: 'HEARTS', image: 'kh.png' },
            ] } };
    });
    const deck = await api.criar();
    const compra = await api.comprar(deck.id, 2);
    assert.equal(urls[0], 'https://deckofcardsapi.com/api/deck/new/shuffle/?deck_count=1');
    assert.equal(urls[1], 'https://deckofcardsapi.com/api/deck/teste/draw/?count=2');
    assert.deepEqual(compra.cartas.map(c => c.valor), [11, 10]);
    assert.equal(compra.restantes, 50);
});

test('falhas HTTP, de rede e cartas insuficientes retornam 502 sem baralho local', async () => {
    for (const fetcher of [
        async () => { throw new Error('timeout'); },
        async () => ({ ok: false }),
        async () => ({ ok: true, json: async () => ({ success: false }) }),
        async () => ({ ok: true, json: async () => ({ success: true, cards: [] }) }),
    ]) {
        await assert.rejects(new DeckApi(fetcher).comprar('teste', 1), { status: 502 });
    }
});
