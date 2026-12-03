// Datos de PRUEBA con la forma que devuelve CoinGecko. No son cotizaciones reales.
export const RESPUESTA_PRUEBA = {
  bitcoin: { usd: 83244.12, usd_24h_change: 1.2345, last_updated_at: 1793740000 },
  ethereum: { usd: 2450.26, usd_24h_change: -2.5, last_updated_at: 1793740000 },
  solana: { usd: 106.31, usd_24h_change: 0.4, last_updated_at: 1793740000 },
};

/** Respuesta HTTP simulada: lo mínimo que usa el servicio (ok, status y json). */
export function respuestaHttp(cuerpo: unknown, estado = 200): Response {
  return {
    ok: estado >= 200 && estado < 300,
    status: estado,
    json: () => Promise.resolve(cuerpo),
  } as Response;
}
