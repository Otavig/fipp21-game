

export const SALDO_INICIAL = 1000;
export const SALDO_MINIMO = 10;
export const FICHAS = [10, 25, 50, 100, 500];



export function pontuar(cartas, { somenteVisiveis = false } = {}) {
  const lista = somenteVisiveis ? cartas.filter((c) => c.visivel) : cartas;
  let total = lista.reduce((soma, c) => soma + c.valor, 0);
  let ases = lista.filter((c) => c.valor === 11).length;
  while (total > 21 && ases > 0) {
    total -= 10;
    ases -= 1;
  }
  return { total, suave: ases > 0 && total <= 21 };
}

export const podeJogar = (saldo) => saldo > SALDO_MINIMO;
