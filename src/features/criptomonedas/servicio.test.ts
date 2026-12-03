// Caso D de la consigna: la función de servicio, con fetch simulado (sin llamar a CoinGecko).
import { expect, test, vi } from 'vitest';
import { RESPUESTA_PRUEBA, respuestaHttp } from '../../pruebas/datos';
import { ErrorApi, obtenerCotizaciones } from './servicio';

const sinCancelar = () => new AbortController().signal;

test('respuesta exitosa: devuelve las cotizaciones con la forma que usa la aplicación', async () => {
  const fetchSimulado = vi.fn().mockResolvedValue(respuestaHttp(RESPUESTA_PRUEBA));
  vi.stubGlobal('fetch', fetchSimulado);

  const cotizaciones = await obtenerCotizaciones(['bitcoin', 'ethereum'], sinCancelar());

  // La transformación convierte el objeto de CoinGecko en una lista con nombres propios.
  expect(cotizaciones).toEqual([
    {
      id: 'bitcoin',
      nombre: 'Bitcoin',
      simbolo: 'BTC',
      usd: 83244.12,
      variacion24h: 1.2345,
      actualizadoEn: new Date(1793740000 * 1000),
    },
    {
      id: 'ethereum',
      nombre: 'Ethereum',
      simbolo: 'ETH',
      usd: 2450.26,
      variacion24h: -2.5,
      actualizadoEn: new Date(1793740000 * 1000),
    },
  ]);

  // Pidió a la API definida en la consigna, con las monedas indicadas.
  const url = new URL(String(fetchSimulado.mock.calls[0]?.[0]));
  expect(url.origin + url.pathname).toBe('https://api.coingecko.com/api/v3/simple/price');
  expect(url.searchParams.get('ids')).toBe('bitcoin,ethereum');
  expect(url.searchParams.get('vs_currencies')).toBe('usd');
});

test('respuesta con ok: false: rechaza con un ErrorApi de tipo http', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuestaHttp({}, 500)));

  const error: unknown = await obtenerCotizaciones(['bitcoin'], sinCancelar()).catch(
    (motivo: unknown) => motivo,
  );

  expect(error).toBeInstanceOf(ErrorApi);
  expect(error).toMatchObject({ tipo: 'http' });
});
