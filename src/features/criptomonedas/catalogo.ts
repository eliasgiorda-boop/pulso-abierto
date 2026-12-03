import type { CoinId, Moneda } from './tipos';

/** Las tres criptomonedas de la Actividad 1, en el orden en que se muestran. */
export const MONEDAS: readonly Moneda[] = [
  { id: 'bitcoin', nombre: 'Bitcoin', simbolo: 'BTC' },
  { id: 'ethereum', nombre: 'Ethereum', simbolo: 'ETH' },
  { id: 'solana', nombre: 'Solana', simbolo: 'SOL' },
];

export const IDS_MONEDAS = MONEDAS.map((moneda) => moneda.id);

/** Comprueba que un texto (por ejemplo, el parámetro de la URL) sea un id admitido. */
export function esCoinId(valor: string | undefined): valor is CoinId {
  return MONEDAS.some((moneda) => moneda.id === valor);
}

export function buscarMoneda(id: CoinId): Moneda {
  const moneda = MONEDAS.find((m) => m.id === id);
  if (!moneda) throw new Error(`Moneda desconocida: ${id}`);
  return moneda;
}
