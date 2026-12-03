// Esquemas de Zod: validan datos reales en tiempo de ejecución.
// TypeScript revisa el código mientras se escribe; Zod revisa los datos cuando llegan.

import { z } from 'zod';

export const MIN_CARACTERES_BUSQUEDA = 2;

/** Única fuente de las opciones del filtro "Mostrar": de acá salen el select, el esquema y el tipo. */
export const ETIQUETAS_MOSTRAR = {
  todas: 'Todas',
  suben: 'Solo las que suben en 24 h',
  bajan: 'Solo las que bajan en 24 h',
  favoritas: 'Solo mis favoritas',
} as const;

export type Mostrar = keyof typeof ETIQUETAS_MOSTRAR;

const VALORES_MOSTRAR = Object.keys(ETIQUETAS_MOSTRAR) as [Mostrar, ...Mostrar[]];

/** Formulario de consulta. Regla 1: búsqueda vacía o de al menos 2 caracteres sin espacios sobrantes. Regla 2: opción de "Mostrar" admitida. */
export const esquemaConsulta = z.object({
  busqueda: z
    .string()
    .trim()
    .refine((texto) => texto.length === 0 || texto.length >= MIN_CARACTERES_BUSQUEDA, {
      error: `Escribí al menos ${MIN_CARACTERES_BUSQUEDA} letras, o dejá el campo vacío para ver las tres criptomonedas.`,
    }),
  mostrar: z.enum(VALORES_MOSTRAR, {
    error: 'Elegí una de las opciones de la lista "Mostrar".',
  }),
});

export type DatosConsulta = z.infer<typeof esquemaConsulta>;

/** Respuesta de /simple/price con include_24hr_change e include_last_updated_at. */
const esquemaPrecio = z.object({
  usd: z.number().finite(),
  usd_24h_change: z.number().finite().nullish(),
  last_updated_at: z.number().int().positive().nullish(),
});

export const esquemaRespuestaPrecios = z.object({
  bitcoin: esquemaPrecio.optional(),
  ethereum: esquemaPrecio.optional(),
  solana: esquemaPrecio.optional(),
});

export type RespuestaPrecios = z.infer<typeof esquemaRespuestaPrecios>;
