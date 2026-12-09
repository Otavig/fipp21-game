


export const IMG_BASE = "https://deckofcardsapi.com/static/img";
export const IMG_VERSO = `${IMG_BASE}/back.png`;

export const imagemCarta = (codigo) => `${IMG_BASE}/${codigo}.png`;

export const NAIPES = {
  HEARTS: { nome: "Copas", simbolo: "♥", vermelho: true },
  DIAMONDS: { nome: "Ouros", simbolo: "♦", vermelho: true },
  CLUBS: { nome: "Paus", simbolo: "♣", vermelho: false },
  SPADES: { nome: "Espadas", simbolo: "♠", vermelho: false },
};


export function valorCarta(value) {
  if (value === "ACE") return 11;
  if (["KING", "QUEEN", "JACK"].includes(value)) return 10;
  return Number(value);
}

const ROTULOS = { ACE: "Ás", KING: "Rei", QUEEN: "Dama", JACK: "Valete" };
export const rotuloCarta = (value) => ROTULOS[value] ?? value;


export function normalizarCarta(apiCard, { visivel = true, ordem = 0 } = {}) {
  return {
    codigo: apiCard.code,
    imagem: apiCard.image || imagemCarta(apiCard.code),
    valor: valorCarta(apiCard.value),
    face: apiCard.value,
    naipe: apiCard.suit,
    visivel,
    ordem,
  };
}
