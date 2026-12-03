// Servicio de acceso a datos: es el único módulo que conoce la API de CoinGecko.
// No muestra mensajes ni toca estado de React: devuelve datos validados o lanza un ErrorApi.

import { MONEDAS } from './catalogo';
import { esquemaRespuestaPrecios, type RespuestaPrecios } from './esquemas';
import type { CoinId, Cotizacion, TipoError } from './tipos';

const ENDPOINT = 'https://api.coingecko.com/api/v3/simple/price';
const TIEMPO_MAXIMO_MS = 10_000;

export class ErrorApi extends Error {
  readonly tipo: TipoError;

  constructor(tipo: TipoError, mensaje: string) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.tipo = tipo;
  }
}

/** Modos para comprobar estados que la API real no produce sola. Solo en desarrollo. */
export type Simulacion = 'vacio' | 'error' | 'limite' | 'lento';

export function leerSimulacion(search: string): Simulacion | null {
  if (!import.meta.env.DEV) return null;
  const valor = new URLSearchParams(search).get('simular');
  return valor === 'vacio' || valor === 'error' || valor === 'limite' || valor === 'lento'
    ? valor
    : null;
}

function esperar(ms: number, senal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (senal.aborted) return reject(new DOMException('Cancelada', 'AbortError'));
    const temporizador = setTimeout(resolve, ms);
    senal.addEventListener('abort', () => {
      clearTimeout(temporizador);
      reject(new DOMException('Cancelada', 'AbortError'));
    });
  });
}

export function esCancelacion(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

function aCotizaciones(datos: RespuestaPrecios, ids: readonly CoinId[]): Cotizacion[] {
  const resultado: Cotizacion[] = [];
  for (const moneda of MONEDAS) {
    const precio = datos[moneda.id];
    if (ids.includes(moneda.id) && precio) {
      resultado.push({
        ...moneda,
        usd: precio.usd,
        variacion24h: precio.usd_24h_change ?? null,
        actualizadoEn: precio.last_updated_at ? new Date(precio.last_updated_at * 1000) : null,
      });
    }
  }
  return resultado;
}

/**
 * Pide las cotizaciones en USD de las monedas indicadas.
 * `senal` permite cancelar la solicitud cuando deja de ser pertinente (respuesta obsoleta).
 */
export async function obtenerCotizaciones(
  ids: readonly CoinId[],
  senal: AbortSignal,
  simulacion: Simulacion | null = null,
): Promise<Cotizacion[]> {
  if (simulacion === 'vacio') {
    await esperar(800, senal);
    return [];
  }
  if (simulacion === 'error') {
    await esperar(800, senal);
    throw new ErrorApi('http', 'El servicio respondió con el código 500 (simulado).');
  }
  if (simulacion === 'limite') {
    await esperar(800, senal);
    throw new ErrorApi('limite', 'Se alcanzó el límite de consultas del servicio (simulado).');
  }
  if (simulacion === 'lento') {
    await esperar(4000, senal);
  }

  // URLSearchParams arma y codifica los parámetros: no se concatena texto a mano.
  const parametros = new URLSearchParams({
    ids: ids.join(','),
    vs_currencies: 'usd',
    include_24hr_change: 'true',
    include_last_updated_at: 'true',
  });
  const url = `${ENDPOINT}?${parametros}`;

  // Una sola señal combina la cancelación externa y el tiempo máximo de espera.
  const porDemora = AbortSignal.timeout(TIEMPO_MAXIMO_MS);
  const senalCombinada = AbortSignal.any([senal, porDemora]);

  let respuesta: Response;
  try {
    respuesta = await fetch(url, {
      signal: senalCombinada,
      headers: { Accept: 'application/json' },
    });
  } catch (error) {
    if (senal.aborted) throw error; // cancelación pedida por la interfaz: no es un error para mostrar
    if (porDemora.aborted)
      throw new ErrorApi('demora', 'El servicio tardó demasiado en responder.');
    throw new ErrorApi('red', 'No se pudo conectar con el servicio.');
  }

  if (respuesta.status === 429) {
    throw new ErrorApi('limite', 'Se alcanzó el límite de consultas del servicio.');
  }
  if (!respuesta.ok) {
    throw new ErrorApi('http', `El servicio respondió con el código ${respuesta.status}.`);
  }

  let json: unknown;
  try {
    json = await respuesta.json();
  } catch (error) {
    if (senal.aborted) throw error;
    if (porDemora.aborted)
      throw new ErrorApi('demora', 'El servicio tardó demasiado en responder.');
    throw new ErrorApi('formato', 'La respuesta del servicio no es un JSON válido.');
  }

  // Límite de confianza: hasta acá el dato es desconocido; después, cumple el contrato.
  const validado = esquemaRespuestaPrecios.safeParse(json);
  if (!validado.success) {
    throw new ErrorApi('formato', 'La respuesta del servicio no tiene el formato esperado.');
  }
  return aCotizaciones(validado.data, ids);
}
