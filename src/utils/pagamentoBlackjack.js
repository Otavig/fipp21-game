export function pontuar(cartas) {
    let total = cartas.reduce((soma, carta) => soma + carta.valor, 0);
    let ases = cartas.filter(carta => carta.valor === 11).length;
    while (total > 21 && ases-- > 0) total -= 10;
    return total;
}

export const natural = cartas => cartas.length === 2 && pontuar(cartas) === 21;

export class PagamentoBlackjack {
    resolver(cartas, dealer, aposta) {
        const pontos = pontuar(cartas);
        const banca = pontuar(dealer);
        if (pontos > 21) return { status: 'estourou', retorno: 0 };
        if (natural(dealer)) return natural(cartas) ? { status: 'empate', retorno: aposta } : { status: 'perdeu', retorno: 0 };
        if (natural(cartas)) return { status: 'blackjack', retorno: Math.round(aposta * 2.5 * 100) / 100 };
        if (banca > 21 || pontos > banca) return { status: 'venceu', retorno: aposta * 2 };
        if (pontos === banca) return { status: 'empate', retorno: aposta };
        return { status: 'perdeu', retorno: 0 };
    }
}
